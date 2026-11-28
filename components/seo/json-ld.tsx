import { headers } from "next/headers";

/**
 * Structured data as <script type="application/ld+json">. It never executes, but it carries the request nonce
 * so the strict CSP stays uniform. "<" is escaped so CMS text can never close the script tag.
 */
export async function JsonLd({ data }: { data: object }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <script
      type="application/ld+json"
      nonce={nonce}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
