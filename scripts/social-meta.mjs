const SITE = 'https://primordiagrants.com';
const IMAGE = `${SITE}/images/primordia_hero_shape.webp`;
const IMAGE_ALT = 'Primordia hero artwork';

export function socialMeta({ title, description, path, robots, escapeHtml = (s) => s }) {
  const url = path === '/' ? `${SITE}/` : `${SITE}${path}`;
  const t = escapeHtml(title);
  const d = escapeHtml(description);
  const robot = robots ? `<meta name="robots" content="${escapeHtml(robots)}">` : '';
  return `${robot}<link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:site_name" content="Primordia Grants"><meta property="og:title" content="${t}"><meta property="og:description" content="${d}"><meta property="og:url" content="${url}"><meta property="og:image" content="${IMAGE}"><meta property="og:image:alt" content="${IMAGE_ALT}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${t}"><meta name="twitter:description" content="${d}"><meta name="twitter:image" content="${IMAGE}"><meta name="twitter:image:alt" content="${IMAGE_ALT}"><link rel="icon" href="/assets/marks/favicon.svg" type="image/svg+xml"><link rel="icon" href="/assets/marks/favicon.png" type="image/png">`;
}
