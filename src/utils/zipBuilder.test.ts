import test from 'node:test';
import assert from 'node:assert/strict';
import { crc32, createZipArchive } from './zipBuilder';
import {
  buildAndroidStudioEntries,
  createAndroidProjectZip,
} from './androidProjectBundle';
import { buildWebProjectEntries } from './webProjectBundle';
import { generateCVIconPng } from './cvIconGenerator';

test('crc32 matches standard IEEE 802.3 checksum', () => {
  const bytes = new TextEncoder().encode('123456789');
  assert.equal(crc32(bytes), 0xcbf43926);
});

test('createZipArchive generates valid PKZIP signatures and EOCD record', () => {
  const zip = createZipArchive([
    { path: 'hello.txt', content: 'مرحبا' },
    { path: 'dir/test.txt', content: 'abc' },
  ]);
  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  // Local file header signature PK\x03\x04
  assert.equal(view.getUint32(0, true), 0x04034b50);
  // EOCD signature at end PK\x05\x06
  assert.equal(view.getUint32(zip.length - 22, true), 0x06054b50);
  // Entry count = 2
  assert.equal(view.getUint16(zip.length - 12, true), 2);
});

test('generateCVIconPng generates valid PNG signature and dimensions', () => {
  const png = generateCVIconPng({ size: 192 });
  assert.deepEqual(Array.from(png.subarray(0, 8)), [137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrView = new DataView(png.buffer, png.byteOffset + 16, 8);
  assert.equal(ihdrView.getUint32(0, false), 192);
  assert.equal(ihdrView.getUint32(4, false), 192);
});

test('buildAndroidStudioEntries contains all Gradle, Kotlin, CV launcher icons, Asset HTML, and GitHub Actions APK workflow files', () => {
  const entries = buildAndroidStudioEntries('https://example.com');
  const paths = entries.map((e) => e.path);

  assert.ok(paths.includes('build.gradle.kts'));
  assert.ok(paths.includes('settings.gradle.kts'));
  assert.ok(paths.includes('app/build.gradle.kts'));
  assert.ok(paths.includes('app/src/main/AndroidManifest.xml'));
  assert.ok(paths.includes('app/src/main/java/com/royalcv/designer/MainActivity.kt'));
  assert.ok(paths.includes('app/src/main/assets/www/index.html'));
  assert.ok(paths.includes('.github/workflows/build-apk.yml'));
  assert.ok(paths.includes('app/src/main/res/drawable/ic_launcher_background.xml'));
  assert.ok(paths.includes('app/src/main/res/drawable/ic_launcher_foreground.xml'));
  assert.ok(paths.includes('app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml'));
  assert.ok(paths.includes('app/src/main/res/mipmap-xxxhdpi/ic_launcher.png'));
  assert.ok(paths.includes('app/src/main/res/mipmap-xxxhdpi/ic_launcher_round.png'));

  const manifest = entries.find((e) => e.path === 'app/src/main/AndroidManifest.xml');
  assert.ok(typeof manifest?.content === 'string');
  assert.ok(manifest.content.includes('@mipmap/ic_launcher'));
  assert.ok(manifest.content.includes('@mipmap/ic_launcher_round'));

  const assetHtml = entries.find((e) => e.path === 'app/src/main/assets/www/index.html');
  assert.ok(typeof assetHtml?.content === 'string');
  assert.ok(assetHtml.content.includes('AndroidBridge.saveBase64File'));

  const zip = createAndroidProjectZip('https://example.com');
  assert.ok(zip.length > 10000);
});

test('buildWebProjectEntries bundles source files, PWA icons, and README into a valid ZIP', () => {
  const entries = buildWebProjectEntries({
    'package.json': '{"name":"royal-cv"}',
    'index.html': '<!doctype html><html></html>',
    'src/App.tsx': 'export default function App() { return null; }',
  });
  const paths = entries.map((e) => e.path);
  assert.ok(paths.includes('package.json'));
  assert.ok(paths.includes('index.html'));
  assert.ok(paths.includes('src/App.tsx'));
  assert.ok(paths.includes('public/apple-touch-icon.png'));
  assert.ok(paths.includes('public/pwa-192x192.png'));
  assert.ok(paths.includes('public/pwa-512x512.png'));
  assert.ok(paths.includes('public/pwa-maskable-512x512.png'));
  assert.ok(paths.includes('README.md'));

  const zip = createZipArchive(entries);
  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  assert.equal(view.getUint32(0, true), 0x04034b50);
  assert.equal(view.getUint32(zip.length - 22, true), 0x06054b50);
});
