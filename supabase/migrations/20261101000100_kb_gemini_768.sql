-- ADR-003: embeddings come from Gemini (gemini-embedding-001 @ 768 dims) during development.
-- kb_chunks is a rebuildable cache, so it is cleared rather than migrated.
drop function if exists public.match_kb_chunks(extensions.vector, text, int);
drop index if exists public.kb_chunks_embedding_idx;
truncate public.kb_chunks;
alter table public.kb_chunks alter column embedding type extensions.vector(768);
create index kb_chunks_embedding_idx on public.kb_chunks using hnsw (embedding extensions.vector_cosine_ops);

create function public.match_kb_chunks(p_embedding extensions.vector(768), p_query text, p_count int default 6)
returns table (id bigint, source text, title text, content text, score float)
language sql stable security definer set search_path = '' as $$
  -- Reciprocal-rank fusion of vector and full-text results.
  with v as (
    select k.id, row_number() over (order by k.embedding operator(extensions.<=>) p_embedding) as r
      from public.kb_chunks k order by k.embedding operator(extensions.<=>) p_embedding limit 20
  ), f as (
    select k.id, row_number() over (order by ts_rank_cd(k.fts, q) desc) as r
      from public.kb_chunks k, websearch_to_tsquery('english', p_query) q
     where k.fts @@ q limit 20
  )
  select k.id, k.source, k.title, k.content,
         coalesce(1.0 / (60 + v.r), 0) + coalesce(1.0 / (60 + f.r), 0) as score
    from public.kb_chunks k
    left join v on v.id = k.id
    left join f on f.id = k.id
   where v.id is not null or f.id is not null
   order by score desc
   limit least(greatest(p_count, 1), 12)
$$;
revoke execute on function public.match_kb_chunks(extensions.vector, text, int) from public, anon, authenticated;
