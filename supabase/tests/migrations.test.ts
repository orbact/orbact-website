import { randomBytes, randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { citext } from "@electric-sql/pglite/contrib/citext";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { vector } from "@electric-sql/pglite-pgvector";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// Applies every migration to an in-memory Postgres and checks the contract the live n8n workflows rely on,
// using the exact SQL those workflows send (see automations in V1 / docs/retention.md).

const dir = join(import.meta.dirname, "..", "migrations");
const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
const PG_CRON = /create extension if not exists pg_cron[^;]*;/i;

let db: PGlite;

const sql = (file: string) => readFileSync(join(dir, file), "utf8").replace(PG_CRON, ""); // PGlite has no pg_cron; a stub stands in

async function one<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T> {
  return (await db.query<T>(text, params)).rows[0] as T;
}

/** Runs `text` as `role`; resolves to the error message, or null on success. */
async function asRole(role: string, text: string): Promise<string | null> {
  try {
    await db.exec(`set role ${role}; ${text}`);
    return null;
  } catch (e) {
    return (e as Error).message;
  } finally {
    await db.exec("reset role");
  }
}

type Job = { job_id: string; kind: string; attempts: number; entity: Record<string, unknown> | null; payload: Record<string, unknown> };
const claim = async (kind: string) => (await db.query<Job>("select * from public.claim_jobs(10, array[$1])", [kind])).rows;
const complete = async (id: string, ok: boolean, error?: string) =>
  (ok
    ? await one<{ status: string }>("select public.complete_job($1::uuid, true) as status", [id])
    : await one<{ status: string }>("select public.complete_job($1::uuid, false, $2) as status", [id, error ?? null])
  ).status;

async function insertContact(email = "ada@example.com", createdAt = "now()") {
  return one<{ id: string }>(
    `insert into public.contact_submissions (name, email, company, service, budget, message, discovery_call, preferred_times, ip_hash, created_at)
     values ('Ada Lovelace', $1, 'Engines Ltd', 'robotics', 'under-5k', 'We would like to automate our intake process.', true, 'Tue mornings CET', 'hash', ${createdAt})
     returning id`,
    [email],
  );
}

beforeAll(async () => {
  db = await PGlite.create({ extensions: { vector, pgcrypto, citext } });
  // Provided by Supabase: API roles, the extensions schema and pg_cron (stubbed so the schedule is observable).
  await db.exec(`
    create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
    create schema extensions;
    create schema cron;
    create table cron.job (jobname text primary key, schedule text, command text);
    create function cron.schedule(job_name text, schedule text, command text) returns bigint language sql as $$
      insert into cron.job values (job_name, schedule, command)
      on conflict (jobname) do update set schedule = excluded.schedule, command = excluded.command
      returning 1::bigint $$;`);
  for (const file of files) await db.exec(sql(file));
});

afterAll(async () => {
  await db.close();
});

describe("schema and privileges", () => {
  it("applies V1 history plus the V2 migration, which is re-runnable", async () => {
    expect(files[0]).toBe("20261101000000_init.sql");
    const v2 = files.filter((f) => f >= "20261127");
    expect(v2.length).toBeGreaterThan(0);
    for (const file of v2) await expect(db.exec(sql(file))).resolves.toBeDefined();
  });

  it("enables and forces RLS on every public table, with no policies", async () => {
    const { rows } = await db.query<{ relname: string; on: boolean; forced: boolean }>(
      `select c.relname, c.relrowsecurity as on, c.relforcerowsecurity as forced
         from pg_class c join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relkind = 'r' order by 1`,
    );
    expect(rows.map((r) => r.relname)).toEqual([
      "automation_logs", "chat_messages", "chat_sessions", "contact_submissions", "data_requests",
      "kb_chunks", "leads", "newsletter_subscribers", "outbox", "rate_limits",
    ]);
    expect(rows.every((r) => r.on && r.forced)).toBe(true);
    expect((await db.query("select 1 from pg_policies where schemaname = 'public'")).rows).toHaveLength(0);
  });

  it("makes every function SECURITY DEFINER with an empty search_path", async () => {
    const { rows } = await db.query<{ proname: string; prosecdef: boolean; proconfig: string[] | string | null }>(
      "select proname, prosecdef, proconfig from pg_proc where pronamespace = 'public'::regnamespace",
    );
    expect(rows.length).toBeGreaterThan(10);
    for (const r of rows) {
      expect(r.prosecdef, r.proname).toBe(true);
      expect(String(r.proconfig), r.proname).toMatch(/search_path=("")?$/);
    }
  });

  it("denies anon and authenticated everything", async () => {
    for (const role of ["anon", "authenticated"]) {
      expect(await asRole(role, "select * from public.contact_submissions")).toMatch(/permission denied/);
      expect(await asRole(role, "insert into public.rate_limits (key, window_start) values ('x', now())")).toMatch(/permission denied/);
      expect(await asRole(role, "select public.rl_hit('x', 60, 1)")).toMatch(/permission denied/);
      expect(await asRole(role, "select * from public.claim_jobs(10, null)")).toMatch(/permission denied/);
    }
  });

  it("limits n8n_worker to the queue functions, with no table access", async () => {
    for (const ok of [
      "select * from public.claim_jobs(10, array['contact.created'])",
      "select public.complete_job(gen_random_uuid(), true)",
      "select * from public.queue_health(now() - interval '1 hour')",
      "select public.weekly_digest()",
      "select public.erase_personal_data('nobody@example.com')",
    ]) {
      expect(await asRole("n8n_worker", ok), ok).toBeNull();
    }
    for (const denied of [
      "select * from public.contact_submissions",
      "select * from public.outbox",
      "insert into public.automation_logs (workflow, level, message) values ('x', 'info', 'x')",
      "select public.rl_hit('x', 60, 1)",
      "select public.request_newsletter_confirmation('a@b.co', 'tok', null)",
      "select public.purge_expired()",
    ]) {
      expect(await asRole("n8n_worker", denied), denied).toMatch(/permission denied/);
    }
  });

  it("lets service_role call the site-facing RPCs", async () => {
    expect(await asRole("service_role", "select public.rl_hit('svc', 60, 5)")).toBeNull();
    expect(await asRole("service_role", "select public.confirm_newsletter('nope')")).toBeNull();
  });

  it("schedules the daily purge", async () => {
    expect(await one("select schedule, command from cron.job where jobname = 'orbact-purge-expired'")).toEqual({
      schedule: "17 3 * * *",
      command: "select public.purge_expired()",
    });
  });

  it("rejects a reused idempotency key", async () => {
    const key = randomUUID();
    await db.query("update public.contact_submissions set idempotency_key = null");
    const { id } = await insertContact();
    await db.query("update public.contact_submissions set idempotency_key = $1 where id = $2", [key, id]);
    const { id: id2 } = await insertContact();
    await expect(db.query("update public.contact_submissions set idempotency_key = $1 where id = $2", [key, id2])).rejects.toThrow(/duplicate key/);
  });
});

describe("rl_hit", () => {
  it("allows p_max hits per window, per key", async () => {
    const hit = async (key: string) => (await one<{ ok: boolean }>("select public.rl_hit($1, 60, 2) as ok", [key])).ok;
    expect([await hit("t:a"), await hit("t:a"), await hit("t:a")]).toEqual([true, true, false]);
    expect(await hit("t:b")).toBe(true);
  });
});

describe("outbox queue (n8n contract)", () => {
  it("enqueues on insert and never hands the same job out twice", async () => {
    await db.exec("delete from public.outbox");
    const ids = [(await insertContact()).id, (await insertContact()).id, (await insertContact()).id];
    const first = (await db.query<Job>("select * from public.claim_jobs(2, array['contact.created'])")).rows;
    const second = (await db.query<Job>("select * from public.claim_jobs(2, array['contact.created'])")).rows;
    expect(first).toHaveLength(2);
    expect(second).toHaveLength(1);
    expect(await claim("contact.created")).toHaveLength(0);
    expect(await claim("lead.created")).toHaveLength(0);

    const all = [...first, ...second];
    expect(new Set(all.map((j) => j.entity!.id))).toEqual(new Set(ids));
    const job = all[0]!;
    expect(job).toMatchObject({ kind: "contact.created", attempts: 1, payload: {} });
    expect(job.entity).toMatchObject({
      name: "Ada Lovelace", email: "ada@example.com", company: "Engines Ltd", service: "robotics",
      budget: "under-5k", preferred_times: "Tue mornings CET", discovery_call: true,
    });
    expect(job.entity!.message).toBeTypeOf("string");
    expect(job.entity).not.toHaveProperty("ip_hash");

    expect(await complete(job.job_id, true)).toBe("done");
    expect(await complete(job.job_id, true)).toBe("ignored");
    expect((await one<{ status: string }>("select status from public.contact_submissions where id = $1", [job.entity!.id])).status).toBe("done");
  });

  it("backs off 1/5/15/60 min, dead-letters after 5 attempts and scrubs PII from errors", async () => {
    await db.exec("delete from public.outbox");
    const { id } = await one<{ id: string }>(
      `insert into public.leads (source, kind, name, email, company, summary, preferred_times)
       values ('chat', 'discovery_call', 'Grace', 'grace@example.com', 'Navy', 'Wants a scoping call', 'Fri pm') returning id`,
    );
    const statuses: string[] = [];
    const delays: number[] = [];
    for (let i = 0; i < 5; i++) {
      const [job] = await claim("lead.created");
      expect(job?.entity).toMatchObject({ id, kind: "discovery_call", name: "Grace", email: "grace@example.com", company: "Navy", preferred_times: "Fri pm", summary: "Wants a scoping call", session_id: null });
      statuses.push(await complete(job!.job_id, false, "550 <grace@example.com> rejected by 10.1.2.3"));
      const row = await one<{ mins: number; last_error: string }>(
        "select round(extract(epoch from next_attempt_at - now()) / 60)::int as mins, last_error from public.outbox where id = $1", [job!.job_id],
      );
      expect(row.last_error).toBe("550 [email] rejected by [ip]");
      if (statuses.at(-1) === "retry") {
        delays.push(row.mins);
        await db.query("update public.outbox set next_attempt_at = now() - interval '1 second' where id = $1", [job!.job_id]);
      }
    }
    expect(statuses).toEqual(["retry", "retry", "retry", "retry", "dead_letter"]);
    expect(delays).toEqual([1, 5, 15, 60]);
    expect(await claim("lead.created")).toHaveLength(0);
    expect((await one<{ status: string }>("select status from public.leads where id = $1", [id])).status).toBe("failed");

    const logs = (await db.query<{ message: string; level: string }>(
      "select l.message, l.level from public.automation_logs l join public.outbox o on o.id = l.job_id where o.entity_id = $1 order by l.created_at", [id],
    )).rows;
    expect(logs).toHaveLength(5);
    expect(logs.at(-1)!.level).toBe("error");
    expect(logs.every((l) => !l.message.includes("@") && !l.message.includes("10.1.2.3"))).toBe(true);

    const health = (await db.query<{ job_id: string; kind: string; status: string; attempts: number; last_error: string }>(
      "select * from public.queue_health(now() - interval '1 hour')",
    )).rows;
    expect(health).toContainEqual(expect.objectContaining({ kind: "lead.created", status: "dead_letter", attempts: 5 }));
  });

  it("returns a NULL entity once the source row is gone", async () => {
    await db.exec("delete from public.outbox");
    const { id } = await one<{ id: string }>(
      "insert into public.data_requests (email, kind, ip_hash) values ('dr@example.com', 'deletion', 'h') returning id",
    );
    const [job] = await claim("data_request.created");
    expect(job!.entity).toMatchObject({ id, email: "dr@example.com", kind: "deletion" });
    expect(job!.entity).toHaveProperty("created_at");
    expect(job!.entity).not.toHaveProperty("ip_hash");
    await complete(job!.job_id, false, "smtp_timeout");
    await db.query("delete from public.data_requests where id = $1", [id]);
    await db.query("update public.outbox set next_attempt_at = now() - interval '1 second'");
    expect((await claim("data_request.created"))[0]!.entity).toBeNull();
  });
});

describe("newsletter double opt-in", () => {
  it("queues the raw token for the email, confirms by token, unsubscribes by id", async () => {
    await db.exec("delete from public.outbox");
    const token = randomBytes(32).toString("base64url");
    await db.query("select public.request_newsletter_confirmation($1, $2, 'h')", ["news@example.com", token]); // routes lowercase first
    const [job] = await claim("newsletter.confirm");
    expect(job!.payload).toEqual({ token });
    expect(job!.entity).toEqual({ id: expect.any(String), email: "news@example.com" });
    expect(await complete(job!.job_id, true)).toBe("done");
    expect((await one<{ payload: object }>("select payload from public.outbox where id = $1", [job!.job_id])).payload).toEqual({});

    const confirm = async (t: string) => (await one<{ ok: boolean }>("select public.confirm_newsletter($1) as ok", [t])).ok;
    expect(await confirm("wrong-token-wrong-token")).toBe(false);
    expect(await confirm(token)).toBe(true);
    expect(await confirm(token)).toBe(false); // single use
    expect((await one<{ status: string }>("select status from public.newsletter_subscribers where email = 'news@example.com'")).status).toBe("confirmed");

    await db.query("select public.request_newsletter_confirmation('news@example.com', $1, 'h')", [randomBytes(32).toString("base64url")]);
    expect(await claim("newsletter.confirm")).toHaveLength(0); // already confirmed: no email

    const subscriber = job!.entity!.id as string;
    expect((await one<{ ok: boolean }>("select public.unsubscribe_newsletter($1) as ok", [subscriber])).ok).toBe(true);
    expect((await one<{ ok: boolean }>("select public.unsubscribe_newsletter($1) as ok", [subscriber])).ok).toBe(false);
  });

  it("expires confirmation tokens", async () => {
    const token = randomBytes(32).toString("base64url");
    await db.query("select public.request_newsletter_confirmation('late@example.com', $1, null)", [token]);
    await db.exec("update public.newsletter_subscribers set token_expires_at = now() - interval '1 minute' where email = 'late@example.com'");
    expect((await one<{ ok: boolean }>("select public.confirm_newsletter($1) as ok", [token])).ok).toBe(false);
  });
});

describe("privacy and retention", () => {
  it("erase_personal_data removes the person everywhere, including chats where they typed their address", async () => {
    await insertContact("Subject@Example.com");
    await insertContact("keep@example.com");
    const [linked, typed, other] = [randomUUID(), randomUUID(), randomUUID()];
    await db.query("insert into public.chat_sessions (id) values ($1), ($2), ($3)", [linked, typed, other]);
    await db.query(
      "insert into public.chat_messages (session_id, role, content) values ($1, 'user', 'hi'), ($2, 'user', 'reach me at SUBJECT@example.com'), ($3, 'user', 'hello')",
      [linked, typed, other],
    );
    await db.query("insert into public.leads (source, kind, email, session_id) values ('chat', 'lead', 'subject@example.com', $1)", [linked]);
    await db.query("insert into public.data_requests (email, kind) values ('subject@example.com', 'deletion')");
    await db.query("select public.request_newsletter_confirmation('subject@example.com', 'tok-tok-tok-tok-tok-tok', null)");

    const { r } = await one<{ r: Record<string, number> }>("select public.erase_personal_data('subject@EXAMPLE.com ') as r");
    expect(r).toEqual({ contacts: 1, subscribers: 1, leads: 1, chat_sessions: 2, data_requests: 1 });
    expect((await one<{ n: number }>("select count(*)::int as n from public.chat_sessions where id = $1", [other])).n).toBe(1);
    expect((await one<{ n: number }>("select count(*)::int as n from public.contact_submissions where email = 'keep@example.com'")).n).toBeGreaterThan(0);
    const { n } = await one<{ n: number }>(
      `select count(*)::int as n from public.outbox o where not exists (select 1 from public.contact_submissions where id = o.entity_id)
         and not exists (select 1 from public.leads where id = o.entity_id) and not exists (select 1 from public.data_requests where id = o.entity_id)
         and not exists (select 1 from public.newsletter_subscribers where id = o.entity_id) and o.status <> 'dead_letter' and o.kind <> 'data_request.created'`,
    );
    expect(n).toBe(0);
  });

  it("erase_personal_data refuses a blank address instead of matching everything", async () => {
    const before = (await one<{ n: number }>("select count(*)::int as n from public.chat_sessions")).n;
    const { r } = await one<{ r: Record<string, number> }>("select public.erase_personal_data('  ') as r");
    expect(Object.values(r).every((v) => v === 0)).toBe(true);
    expect((await one<{ n: number }>("select count(*)::int as n from public.chat_sessions")).n).toBe(before);
  });

  it("purge_expired applies docs/retention.md", async () => {
    await db.exec(`
      delete from public.outbox; delete from public.contact_submissions; delete from public.leads; delete from public.data_requests;
      delete from public.chat_sessions; delete from public.automation_logs; delete from public.rate_limits; delete from public.newsletter_subscribers;`);
    await insertContact("old@example.com", "now() - interval '25 months'");
    await insertContact("new@example.com", "now() - interval '23 months'");
    await db.exec(`
      insert into public.leads (source, kind, created_at) values ('chat', 'lead', now() - interval '25 months'), ('chat', 'lead', now());
      insert into public.data_requests (email, kind, created_at) values ('x@example.com', 'access', now() - interval '25 months');
      insert into public.chat_sessions (id, last_active_at) values (gen_random_uuid(), now() - interval '91 days'), (gen_random_uuid(), now());
      insert into public.automation_logs (workflow, level, message, created_at) values ('w', 'info', 'old', now() - interval '91 days'), ('w', 'info', 'new', now() - interval '60 days');
      insert into public.rate_limits (key, window_start) values ('old', now() - interval '2 days'), ('new', now());
      insert into public.newsletter_subscribers (email, status, created_at) values
        ('stale@example.com', 'pending', now() - interval '8 days'), ('fresh@example.com', 'pending', now()),
        ('member@example.com', 'confirmed', now() - interval '400 days');
      update public.outbox set status = 'done', processed_at = now() - interval '31 days';`);
    await db.query("select public.purge_expired()");
    const count = async (t: string) => (await one<{ n: number }>(`select count(*)::int as n from public.${t}`)).n;
    expect({
      contacts: await count("contact_submissions"), leads: await count("leads"), data_requests: await count("data_requests"),
      chat_sessions: await count("chat_sessions"), logs: await count("automation_logs"), rate_limits: await count("rate_limits"),
      subscribers: await count("newsletter_subscribers"), outbox: await count("outbox"),
    }).toEqual({ contacts: 1, leads: 1, data_requests: 0, chat_sessions: 1, logs: 1, rate_limits: 1, subscribers: 2, outbox: 0 });
  });

  it("weekly_digest keeps the shape the digest workflow renders", async () => {
    const { d } = await one<{ d: Record<string, unknown> & { leads: Record<string, unknown>[] } }>("select public.weekly_digest() as d");
    for (const key of ["contacts", "discovery_calls", "chat_leads", "chat_sessions", "new_subscribers", "dead_letters", "stuck", "leads"]) {
      expect(d).toHaveProperty(key);
    }
    expect(Object.keys(d.leads[0] ?? { name: 1, company: 1, service: 1, call: 1, at: 1 }).sort()).toEqual(["at", "call", "company", "name", "service"]);
  });
});

describe("assistant helpers", () => {
  it("match_kb_chunks fuses vector and full-text rank (768 dims)", async () => {
    const vec = (hot: number) => `[${Array.from({ length: 768 }, (_, i) => (i === hot ? 1 : 0)).join(",")}]`;
    await db.query(
      "insert into public.kb_chunks (source, source_id, title, content, embedding) values ('doc', 'a', 'Robotics', 'Safety-first robot cells', $1), ('doc', 'b', 'Agents', 'Supervised agents', $2)",
      [vec(0), vec(1)],
    );
    const { rows } = await db.query<{ source_id: string }>("select k.source_id from public.match_kb_chunks($1, 'robot safety', 2) m join public.kb_chunks k on k.id = m.id", [vec(0)]);
    expect(rows[0]!.source_id).toBe("a");
  });

  it("chat_spend_today sums today's cost only", async () => {
    const id = randomUUID();
    await db.query("insert into public.chat_sessions (id) values ($1)", [id]);
    await db.query(
      "insert into public.chat_messages (session_id, role, content, cost_usd, created_at) values ($1, 'assistant', 'a', 0.25, now()), ($1, 'assistant', 'b', 9, now() - interval '2 days')",
      [id],
    );
    expect(Number((await one<{ s: string }>("select public.chat_spend_today() as s")).s)).toBeCloseTo(0.25);
  });
});
