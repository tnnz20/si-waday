import { APP_NAME, DEFAULT_SITE_URL, OG_IMAGE_PATH } from '@/constants/index';

export interface SeoMetaInput {
  title: string;
  description: string;
  path?: string;
  origin?: string;
  imageAlt?: string;
}

export interface RouteMatchLike {
  id?: string;
  loaderData?: unknown;
}

function normalizeOrigin(rawOrigin?: string): string {
  const candidate = (rawOrigin || DEFAULT_SITE_URL).trim();
  try {
    return new URL(candidate).origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

function normalizePath(rawPath?: string): string {
  if (!rawPath || rawPath === '/') return '/';
  return rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
}

export function resolveSiteOrigin(matches?: ReadonlyArray<RouteMatchLike | undefined>): string {
  const rootMatch = matches?.find((match) => match?.id === 'root');
  if (
    rootMatch &&
    typeof rootMatch.loaderData === 'object' &&
    rootMatch.loaderData !== null &&
    'origin' in rootMatch.loaderData &&
    typeof rootMatch.loaderData.origin === 'string'
  ) {
    return normalizeOrigin(rootMatch.loaderData.origin);
  }
  return DEFAULT_SITE_URL;
}

export function buildSeoMeta({
  title,
  description,
  path = '/',
  origin = DEFAULT_SITE_URL,
  imageAlt = `${APP_NAME} — Wadah Aspirasi & Aduan Warga Kabupaten Tapin`,
}: SeoMetaInput) {
  const normalizedOrigin = normalizeOrigin(origin);
  const normalizedPath = normalizePath(path);
  const pageUrl = `${normalizedOrigin}${normalizedPath}`;
  const imageUrl = `${normalizedOrigin}${OG_IMAGE_PATH}`;

  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:type', content: 'website' },
    { property: 'og:locale', content: 'id_ID' },
    { property: 'og:site_name', content: APP_NAME },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: pageUrl },
    { property: 'og:image', content: imageUrl },
    { property: 'og:image:type', content: 'image/png' },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: imageAlt },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: imageUrl },
  ];
}
