import slugify from 'limax';

import { SITE, APP_BLOG } from 'astrowind:config';

import { trim } from '~/utils/utils';

export const trimSlash = (s: string) => trim(trim(s, '/'));
const createPath = (...params: string[]) => {
  const paths = params
    .map((el) => trimSlash(el))
    .filter((el) => !!el)
    .join('/');
  return '/' + paths + (SITE.trailingSlash && paths ? '/' : '');
};

const BASE_PATHNAME = SITE.base || '/';

export const cleanSlug = (text = '') =>
  trimSlash(text)
    .split('/')
    .map((slug) => slugify(slug))
    .join('/');

export const BLOG_BASE = cleanSlug(APP_BLOG?.list?.pathname);
export const CATEGORY_BASE = cleanSlug(APP_BLOG?.category?.pathname);
export const TAG_BASE = cleanSlug(APP_BLOG?.tag?.pathname) || 'tag';

export const POST_PERMALINK_PATTERN = trimSlash(APP_BLOG?.post?.permalink || `${BLOG_BASE}/%slug%`);

/**
 * Schemes we are willing to emit into an `href`/`content` attribute.
 *
 * Both `getPermalink` and `getCanonical` interpolate their input straight into
 * markup, so the value is an XSS sink. Any other scheme — `javascript:`,
 * `data:`, `vbscript:` — must never be reflected: page content that reaches
 * here comes from Markdown frontmatter, which is the least trusted input the
 * build sees.
 */
const SAFE_URL_PROTOCOLS = ['http:', 'https:'];

const URL_SCHEME = /^([a-zA-Z][a-zA-Z0-9+.-]*):/;

/**
 * A link is safe when it is root-relative, an in-page fragment, a scheme-less
 * site slug, or an absolute http(s) URL.
 *
 * Protocol-relative (`//evil.example`) is rejected on purpose: it inherits the
 * current scheme and silently leaves the origin, which also bypasses the
 * `https`-only assumptions above. Backslashes are rejected for the same
 * reason — the URL parser normalises `\` to `/` for http(s), so `/\evil.example`
 * (or `\evil.example`) resolves to `https://evil.example/`.
 */
const isSafeLink = (value: string): boolean => {
  if (value.includes('\\')) return false;
  if (value.startsWith('#')) return true;
  if (value.startsWith('//')) return false;
  if (value.startsWith('/')) return true;

  const scheme = URL_SCHEME.exec(value);
  if (!scheme) return true; // plain relative segment such as `about`

  return SAFE_URL_PROTOCOLS.includes(`${scheme[1].toLowerCase()}:`);
};

/** */
export const getCanonical = (path = ''): string | URL => {
  const fallback = String(new URL('/', SITE.site));

  let url: string;
  let parsed: URL;
  try {
    parsed = new URL(path, SITE.site);
    url = String(parsed);
  } catch {
    // `new URL` throws on input it cannot resolve at all (e.g. `https://`).
    return fallback;
  }

  // `new URL` keeps whatever scheme it is given, so `javascript:alert(1)` would
  // resolve to itself and land in the canonical/og:url attributes verbatim.
  if (!SAFE_URL_PROTOCOLS.includes(parsed.protocol)) {
    return fallback;
  }

  // Belt and braces for origin escapes such as `/\evil.example`, which the URL
  // parser normalises to another host while still reporting an https protocol.
  if (SITE.site && parsed.origin !== new URL(String(SITE.site)).origin) {
    return fallback;
  }

  if (SITE.trailingSlash == false && path && url.endsWith('/')) {
    return url.slice(0, -1);
  } else if (SITE.trailingSlash == true && path && !url.endsWith('/')) {
    return url + '/';
  }
  return url;
};

/** */
export const getPermalink = (slug = '', type = 'page'): string => {
  let permalink: string;

  // Discard anything we would not want to see in an `href`. Returning an empty
  // string keeps the caller's markup valid (an empty href points at the current
  // page) without reflecting an attacker-controlled scheme.
  if (!isSafeLink(slug)) {
    return '';
  }

  if (slug.startsWith('https://') || slug.startsWith('http://') || slug.startsWith('#')) {
    return slug;
  }

  switch (type) {
    case 'home':
      permalink = getHomePermalink();
      break;

    case 'blog':
      permalink = getBlogPermalink();
      break;

    case 'asset':
      permalink = getAsset(slug);
      break;

    case 'category':
      permalink = createPath(CATEGORY_BASE, trimSlash(slug));
      break;

    case 'tag':
      permalink = createPath(TAG_BASE, trimSlash(slug));
      break;

    case 'post':
      permalink = createPath(trimSlash(slug));
      break;

    case 'page':
    default:
      permalink = createPath(slug);
      break;
  }

  return definitivePermalink(permalink);
};

/** */
export const getHomePermalink = (): string => getPermalink('/');

/** */
export const getBlogPermalink = (): string => getPermalink(BLOG_BASE);

/** */
export const getAsset = (path: string): string =>
  '/' +
  [BASE_PATHNAME, path]
    .map((el) => trimSlash(el))
    .filter((el) => !!el)
    .join('/');

/** */
const definitivePermalink = (permalink: string): string => createPath(BASE_PATHNAME, permalink);
