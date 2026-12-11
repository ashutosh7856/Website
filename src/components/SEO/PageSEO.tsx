import { Helmet } from 'react-helmet-async';
import { absoluteUrl } from '@/lib/siteUrl.mjs';
import { hasOrganizationNode, organizationJsonLd, referencesOrganization } from '@/lib/organizationSchema';

const DEFAULT_IMAGE = absoluteUrl('/og-image.png');
const SITE_NAME = 'ProCounsel';

interface PageSEOProps {
  title: string;
  description: string;
  /** Site path of the canonical URL; `false` for a page that must not have one (the 404 page). */
  canonical?: string | false;
  image?: string;
  type?: 'website' | 'article';
  noIndex?: boolean;
  jsonLd?: object | object[];
  keywords?: string;
}

const ARTICLE_TYPES = new Set(['Article', 'BlogPosting', 'NewsArticle']);

/**
 * Two page-level fills, so no page has to repeat them:
 * - an Article with no image gets the page's og:image (the same picture the
 *   share card uses), which Google lists as recommended for Article;
 * - a page whose JSON-LD points at ProCounsel by @id gets the one full
 *   Organization node (src/lib/organizationSchema.ts), so the reference
 *   resolves on the page itself.
 */
function withPageDefaults(schemas: object[], image: string): object[] {
  const out = schemas.map((s) => {
    const type = (s as { '@type'?: unknown })['@type'];
    if (typeof type === 'string' && ARTICLE_TYPES.has(type) && !(s as { image?: unknown }).image) {
      return { ...s, image };
    }
    return s;
  });
  if (referencesOrganization(out) && !hasOrganizationNode(out)) out.push(organizationJsonLd());
  return out;
}

const MAX_BRANDED_TITLE = 65;

function brandedTitle(title: string): string {
  const suffix = ` | ${SITE_NAME}`;
  // Titles written with the suffix already: keep it only if it fits.
  if (title.endsWith(suffix)) return title.length <= MAX_BRANDED_TITLE ? title : title.slice(0, -suffix.length);
  if (title.toLowerCase().includes(SITE_NAME.toLowerCase())) return title;
  const branded = `${title}${suffix}`;
  return branded.length <= MAX_BRANDED_TITLE ? branded : title;
}

const MAX_DESCRIPTION = 160;

/**
 * Search results show about 155–160 characters of a description and cut the
 * rest mid-word. Longer ones end at the last full sentence that fits, or at a
 * word boundary with an ellipsis, so the snippet always reads cleanly.
 */
function clampDescription(text: string): string {
  const t = text.trim();
  if (t.length <= MAX_DESCRIPTION) return t;
  const head = t.slice(0, MAX_DESCRIPTION);
  const sentence = Math.max(head.lastIndexOf(". "), head.endsWith(".") ? head.length - 1 : -1);
  if (sentence >= 100) return head.slice(0, sentence + 1);
  const cut = t.slice(0, MAX_DESCRIPTION - 1);
  const space = cut.lastIndexOf(" ");
  return `${cut.slice(0, space > 100 ? space : cut.length).replace(/[\s,;:–—-]+$/, "")}…`;
}

export default function PageSEO({
  title,
  description,
  canonical,
  image = DEFAULT_IMAGE,
  type = 'website',
  noIndex = false,
  jsonLd,
  keywords,
}: PageSEOProps) {
  // Case-insensitive so a title already mentioning the brand (e.g. "Procounsel")
  // doesn't get "| ProCounsel" appended, producing a duplicate brand mention.
  // The brand suffix is only added while the whole title still fits in a
  // search result (~65 characters); past that Google cuts the title off and
  // the page's own keywords lose to " | ProCounsel".
  const fullTitle = brandedTitle(title);
  const metaDescription = clampDescription(description);
  // Always the trailing-slash form Cloudflare Pages serves (see lib/siteUrl.mjs).
  // Without an explicit canonical, use the current path minus query/hash — a
  // ?utm_source=... must never become the canonical.
  const canonicalUrl =
    canonical === false
      ? null
      : absoluteUrl(canonical ?? (typeof window !== 'undefined' ? window.location.pathname : '/'));

  const schemas = withPageDefaults(jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [], image);

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      {keywords && <meta name="keywords" content={keywords} />}
      {/* noindex still FOLLOWS: a thin listing page should not be indexed, but
          the real articles and profiles it links to must stay discoverable.
          nofollow here would strand them. */}
      <meta name="robots" content={noIndex ? 'noindex,follow' : 'index,follow,max-image-preview:large'} />
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}

      {/* Open Graph */}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
      {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={image} />

      {/* JSON-LD Structured Data */}
      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
}
