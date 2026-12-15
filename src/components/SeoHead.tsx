import { useEffect } from 'react';
import { useStudioData } from '../context/StudioDataContext';
import { DEFAULT_SITE_COPY } from '../data/virekData';
import { instagramProfileUrl } from '../utils/securityValidation';

export interface SeoHeadProps {
  title: string;
  description: string;
  canonicalPath: string;
  noindex?: boolean;
  schema?: Record<string, unknown> | Array<Record<string, unknown>>;
}

const SITE_BASE_URL = 'https://virek.in';
const DEFAULT_OG_IMAGE = `${SITE_BASE_URL}/og-image.jpg`;

function setMetaTag(attrName: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attrName}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonicalLink(href: string) {
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function buildOrganizationSchema(instagramHandle = DEFAULT_SITE_COPY.instagramHandle) {
  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'ProfessionalService'],
    '@id': `${SITE_BASE_URL}/#organization`,
    name: 'Virek Studio',
    alternateName: 'Virek',
    url: SITE_BASE_URL,
    logo: `${SITE_BASE_URL}/logo.svg`,
    email: 'hello@virek.in',
    description:
      'Software engineering studio in India building fast websites, Android applications, and custom internal business systems for teams in India and worldwide.',
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'IN',
    },
    areaServed: ['IN', 'US', 'GB', 'SG', 'AE'],
    sameAs: [
      'https://voffice.virek.in',
      'https://gitaverse.virek.in',
      'https://wanderhost.virek.in',
      ...(instagramHandle ? [instagramProfileUrl(instagramHandle)] : []),
    ],
  };
}

export function buildBreadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_BASE_URL}${item.path}`,
    })),
  };
}

export function SeoHead({
  title,
  description,
  canonicalPath,
  noindex = false,
  schema,
}: SeoHeadProps) {
  const instagramHandle = useStudioData().content.siteSettings.instagramHandle ?? '';
  useEffect(() => {
    const cleanPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
    const canonicalUrl = `${SITE_BASE_URL}${cleanPath === '/' ? '/' : cleanPath}`;

    document.title = title;
    setMetaTag('name', 'description', description);
    setMetaTag('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');

    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:site_name', 'Virek Studio');
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', DEFAULT_OG_IMAGE);

    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', DEFAULT_OG_IMAGE);

    setCanonicalLink(canonicalUrl);

    const scriptId = 'virek-route-jsonld';
    let jsonLdScript = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!jsonLdScript) {
      jsonLdScript = document.createElement('script');
      jsonLdScript.id = scriptId;
      jsonLdScript.type = 'application/ld+json';
      document.head.appendChild(jsonLdScript);
    }

    const graph = [buildOrganizationSchema(instagramHandle), ...(Array.isArray(schema) ? schema : schema ? [schema] : [])];
    jsonLdScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    }).replace(/</g, '\\u003c');
  }, [title, description, canonicalPath, noindex, schema, instagramHandle]);

  return null;
}
