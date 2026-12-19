import { generateCVIconPng } from './cvIconGenerator';
import { createZipArchive, type ZipEntryInput } from './zipBuilder';

export function buildWebProjectEntries(
  sourceFiles: Record<string, string>
): ZipEntryInput[] {
  const entries: ZipEntryInput[] = Object.entries(sourceFiles)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([filePath, content]) => ({
      path: filePath,
      content,
    }));

  entries.push(
    {
      path: 'public/apple-touch-icon.png',
      content: generateCVIconPng({ size: 180 }),
    },
    {
      path: 'public/pwa-192x192.png',
      content: generateCVIconPng({ size: 192 }),
    },
    {
      path: 'public/pwa-512x512.png',
      content: generateCVIconPng({ size: 512 }),
    },
    {
      path: 'public/pwa-maskable-512x512.png',
      content: generateCVIconPng({ size: 512, maskable: true }),
    },
    {
      path: 'README.md',
      content: `# مصمم السيرة الذاتية (Royal CV Designer)

تطبيق ويب تقدمي (PWA) متكامل لتصميم وتصدير السيرة الذاتية باللغة العربية بصيغتي PDF و PNG، مع حزمة جاهزة لبناء تطبيق أندرويد APK.

## التشغيل المحلي
\`\`\`bash
npm install
npm run dev
\`\`\`

## بناء نسخة الإنتاج والنشر على Vercel أو Netlify أو GitHub Pages
\`\`\`bash
npm run build
\`\`\`
سيتم توليد الملفات الجاهزة داخل مجلد \`dist/\`.
`,
    }
  );

  return entries;
}

export async function createWebProjectZip(): Promise<Uint8Array> {
  const mod = await import('virtual:project-source-files');
  const entries = buildWebProjectEntries(mod.projectSourceFiles);
  return createZipArchive(entries);
}
