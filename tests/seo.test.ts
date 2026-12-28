import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { APP_NAME, DEFAULT_SITE_URL, OG_IMAGE_PATH } from '../app/constants/index';
import { buildSeoMeta, resolveSiteOrigin } from '../app/lib/seo';

const publicDir = path.resolve(process.cwd(), 'public');

function readPngDimensions(filePath: string) {
  const buf = fs.readFileSync(filePath);
  assert.deepEqual(
    buf.subarray(0, 8),
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    `${path.basename(filePath)} must be a valid PNG`
  );
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

test('resolveSiteOrigin reads root loader origin and falls back cleanly', () => {
  assert.equal(resolveSiteOrigin(undefined), DEFAULT_SITE_URL);
  assert.equal(resolveSiteOrigin([{ id: 'root', loaderData: {} }]), DEFAULT_SITE_URL);
  assert.equal(
    resolveSiteOrigin([
      { id: 'root', loaderData: { origin: 'https://example.tapinkab.go.id/some-path' } },
    ]),
    'https://example.tapinkab.go.id'
  );
  assert.equal(
    resolveSiteOrigin([{ id: 'root', loaderData: { origin: 'not-a-valid-url' } }]),
    DEFAULT_SITE_URL
  );
});

test('buildSeoMeta outputs complete Open Graph and Twitter card metadata', () => {
  const meta = buildSeoMeta({
    title: 'Si Wadai - Test',
    description: 'Deskripsi uji SEO.',
    path: 'form/aspiration',
    origin: 'https://siwadai.tapinkab.go.id',
  });

  const byKey = new Map<string, string>();
  for (const tag of meta) {
    if ('title' in tag && typeof tag.title === 'string') {
      byKey.set('title', tag.title);
    } else if ('property' in tag && typeof tag.property === 'string') {
      byKey.set(tag.property, String(tag.content));
    } else if ('name' in tag && typeof tag.name === 'string') {
      byKey.set(tag.name, String(tag.content));
    }
  }

  assert.equal(APP_NAME, 'Si Wadai');
  assert.equal(byKey.get('title'), 'Si Wadai - Test');
  assert.equal(byKey.get('description'), 'Deskripsi uji SEO.');
  assert.equal(byKey.get('og:type'), 'website');
  assert.equal(byKey.get('og:locale'), 'id_ID');
  assert.equal(byKey.get('og:url'), 'https://siwadai.tapinkab.go.id/form/aspiration');
  assert.equal(byKey.get('og:image'), `https://siwadai.tapinkab.go.id${OG_IMAGE_PATH}`);
  assert.equal(byKey.get('og:image:width'), '1200');
  assert.equal(byKey.get('og:image:height'), '630');
  assert.equal(byKey.get('twitter:card'), 'summary_large_image');
  assert.equal(byKey.get('twitter:image'), `https://siwadai.tapinkab.go.id${OG_IMAGE_PATH}`);
});

test('brand vector, favicon, app icon, manifest, and OG assets exist with valid formats and dimensions', () => {
  for (const svgName of ['logo.svg', 'favicon.svg']) {
    const content = fs.readFileSync(path.join(publicDir, svgName), 'utf8');
    assert.ok(content.includes('<svg'), `${svgName} must contain <svg`);
    assert.equal(content.includes('Megaphone'), false, `${svgName} must not reference Megaphone`);
    assert.equal(content.includes('#FF7557'), false, `${svgName} must not contain old coral hex`);
  }

  const icoBuf = fs.readFileSync(path.join(publicDir, 'favicon.ico'));
  assert.deepEqual(
    icoBuf.subarray(0, 4),
    Buffer.from([0x00, 0x00, 0x01, 0x00]),
    'favicon.ico must start with ICO header bytes'
  );
  assert.ok(icoBuf.readUInt16LE(4) >= 3, 'favicon.ico should embed multiple sizes');

  assert.deepEqual(readPngDimensions(path.join(publicDir, 'apple-touch-icon.png')), {
    width: 180,
    height: 180,
  });
  assert.deepEqual(readPngDimensions(path.join(publicDir, 'icon-192.png')), {
    width: 192,
    height: 192,
  });
  assert.deepEqual(readPngDimensions(path.join(publicDir, 'icon-512.png')), {
    width: 512,
    height: 512,
  });
  assert.deepEqual(readPngDimensions(path.join(publicDir, 'og-image.png')), {
    width: 1200,
    height: 630,
  });

  const manifest = JSON.parse(
    fs.readFileSync(path.join(publicDir, 'site.webmanifest'), 'utf8')
  ) as {
    name: string;
    short_name: string;
    icons: Array<{ src: string; sizes: string; type: string }>;
    theme_color: string;
  };
  assert.equal(manifest.short_name, 'Si Wadai');
  assert.ok(manifest.name.startsWith('Si Wadai'));
  assert.equal(manifest.theme_color, '#0A9946');
  const iconSrcs = manifest.icons.map((i) => i.src);
  assert.ok(iconSrcs.includes('/icon-192.png'));
  assert.ok(iconSrcs.includes('/icon-512.png'));
});
