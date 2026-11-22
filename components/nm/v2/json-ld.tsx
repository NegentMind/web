/**
 * JSON-LD structured data (schema.org). Server component: emits a plain
 * <script> that React hoists into <head>. The < escaping is the standard
 * XSS-safe serialization for inline JSON — a literal "</script>" inside a
 * string value would otherwise close the tag early.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
