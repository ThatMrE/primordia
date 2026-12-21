import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (name) => readFile(new URL('../' + name, import.meta.url), 'utf8');

test('security headers deny framing and keep the existing policy', async () => {
  const toml = await read('netlify.toml');
  assert.match(toml, /X-Frame-Options = "DENY"/);
  assert.doesNotMatch(toml, /X-Frame-Options = "SAMEORIGIN"/);
  assert.match(toml, /X-Content-Type-Options = "nosniff"/);
  assert.match(toml, /Referrer-Policy = "strict-origin-when-cross-origin"/);
  assert.match(toml, /Permissions-Policy = "camera=\(\), microphone=\(\), geolocation=\(\)"/);
  assert.match(toml, /command = "npm run build && npm test && npm run check"/);
  assert.match(toml, /directory = "netlify\/functions"/);
  assert.match(toml, /from = "\/apply"/);
});

test('public pages publish a title, description, canonical URL, and social cards', async () => {
  const pages = {
    'index.html': 'https://primordiagrants.com/',
    'apply.html': 'https://primordiagrants.com/apply',
    'about.html': 'https://primordiagrants.com/about',
    'grantees.html': 'https://primordiagrants.com/grantees',
    'fund-experiments.html': 'https://primordiagrants.com/fund-experiments',
    'cohort-1.html': 'https://primordiagrants.com/cohort-1',
    'message.html': 'https://primordiagrants.com/message',
    'thanks.html': 'https://primordiagrants.com/thanks',
  };
  for (const [file, url] of Object.entries(pages)) {
    const html = await read(file);
    assert.match(html, /<title>[^<]+<\/title>/, file);
    assert.match(html, /<meta name="description" content="[^"]+"/, file);
    assert.match(html, new RegExp(`<link rel="canonical" href="${url}">`), file);
    assert.match(html, /property="og:title"/, file);
    assert.match(html, /property="og:image"/, file);
    assert.match(html, /name="twitter:card" content="summary_large_image"/, file);
    assert.match(html, /href="\/assets\/marks\/favicon\.png"/, file);
    assert.match(html, /flagship\.css/, file);
  }
});

test('review and missing pages stay out of the index', async () => {
  for (const file of ['review.html', 'review/community.html', '404.html', 'image-lab.html']) {
    const html = await read(file);
    assert.match(html, /noindex/, file);
  }
});

test('motion, type floor, and contrast tokens stay in range', async () => {
  const flagship = await read('styles/flagship.css');
  const type = await read('assets/ds/tokens/typography.css');
  const color = await read('assets/ds/tokens/colors.css');
  const handbook = await read('styles/handbook.css');
  assert.match(flagship, /prefers-reduced-motion:\s*reduce/);
  assert.match(type, /--t-mono:\s+14px/);
  assert.match(type, /--t-mono-sm:\s+14px/);
  assert.match(type, /--t-small:\s+16px/);
  assert.match(color, /--fg3:\s+rgba\(242,239,230,0\.68\)/);
  assert.match(color, /--fg3-inv:\s+rgba\(7,8,10,0\.72\)/);
  assert.match(handbook, /color:\s+#146b4c/);
  assert.doesNotMatch(handbook, /#71cdb5/);
});

test('the license names Elliot Roth and the build publishes the sitemap', async () => {
  const license = await read('LICENSE');
  assert.match(license, /MIT License/);
  assert.match(license, /Copyright 2026 Elliot Roth/);
  const sitemap = await read('static-dist/sitemap.xml');
  const robots = await read('static-dist/robots.txt');
  assert.match(sitemap, /https:\/\/primordiagrants\.com\//);
  assert.match(sitemap, /\/projects\/mitochondrial-transfer-granulocytes/);
  assert.doesNotMatch(sitemap, /\/review/);
  assert.match(robots, /Disallow: \/review/);
  assert.match(robots, /Sitemap: https:\/\/primordiagrants\.com\/sitemap\.xml/);
});
