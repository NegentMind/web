/**
 * JSON-LD structured data (schema.org) for the v2 marketing surface.
 *
 * Server component: emits a plain <script> that React hoists into <head>. The
 * `<` escaping is the standard XSS-safe serialization for inline JSON — a
 * literal "</script>" inside a string value would otherwise close the tag
 * early.
 *
 * Nodes are built as an `@graph` with stable `@id`s so entities are addressable
 * and referenced instead of duplicated. One rule matters here: search engines
 * resolve `{"@id": ...}` only inside the block that defines the node, so every
 * graph that references the organization must include `organizationNode()`.
 * Duplicating a node across blocks is cheaper than a dangling reference.
 */
import { FOUNDER_URL, ORG_URL, SITE_URL } from "@/lib/site";

/** Any schema.org node. Values are serialized verbatim, never evaluated. */
export type JsonLdNode = Record<string, unknown>;

/** A single document carrying several nodes, cross-referenced by `@id`. */
export type JsonLdGraph = JsonLdNode & {
  "@context": "https://schema.org";
  "@graph": JsonLdNode[];
};

/** Stable identifiers: one per entity, independent of locale. */
export const ORG_NODE_ID = `${SITE_URL}/#organization`;
export const WEBSITE_NODE_ID = `${SITE_URL}/#website`;
export const FOUNDER_NODE_ID = `${SITE_URL}/#founder`;

export function JsonLd({ data }: { data: JsonLdNode }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

/** Wraps nodes in one `@context`/`@graph` document. */
export function graph(...nodes: readonly JsonLdNode[]): JsonLdGraph {
  return { "@context": "https://schema.org", "@graph": [...nodes] };
}

export function organizationNode(): JsonLdNode {
  return {
    "@type": "Organization",
    "@id": ORG_NODE_ID,
    name: "NEGENT MIND",
    url: SITE_URL,
    logo: `${SITE_URL}/icon.svg`,
    sameAs: [ORG_URL],
  };
}

export function webSiteNode(): JsonLdNode {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_NODE_ID,
    name: "NEGENT MIND",
    url: SITE_URL,
    inLanguage: ["en", "es"],
    publisher: { "@id": ORG_NODE_ID },
  };
}

/** Site-wide identity graph: emitted once from the locale layout. */
export function siteGraph(): JsonLdGraph {
  return graph(organizationNode(), webSiteNode());
}

export type BreadcrumbItem = {
  /** Visible label of the crumb, in the page's language. */
  name: string;
  /** Locale-relative href; absolutized here, since schema wants absolute URLs. */
  href: string;
};

/**
 * BreadcrumbList for hierarchy that really exists (list → detail). The tuple
 * type rejects an empty trail at compile time. `@id` is anchored to the
 * deepest URL so two locale variants never share one breadcrumb node.
 */
export function breadcrumbList(
  items: readonly [BreadcrumbItem, ...BreadcrumbItem[]],
): JsonLdNode {
  const trail = items.map((item) => ({
    name: item.name,
    url: new URL(item.href, SITE_URL).href,
  }));
  return {
    "@type": "BreadcrumbList",
    "@id": `${trail[trail.length - 1].url}#breadcrumb`,
    itemListElement: trail.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export type FounderNodeInput = {
  name: string;
  /** Localized role, taken from the page copy (`about.founder.role`). */
  jobTitle: string;
};

/**
 * The maintainer, identified site-wide rather than per locale. Only the fields
 * the copy actually carries are asserted: the repo declares no personal site,
 * so the GitHub profile is the node's only URL.
 */
export function founderNode({ name, jobTitle }: FounderNodeInput): JsonLdNode {
  return {
    "@type": "Person",
    "@id": FOUNDER_NODE_ID,
    name,
    jobTitle,
    url: FOUNDER_URL,
    worksFor: { "@id": ORG_NODE_ID },
  };
}
