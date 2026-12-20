/**
 * Ties the committed résumé PDF to the files it was printed from.
 * build-resume-pdf.mjs stamps the PDF with a hash of those files;
 * check-resume-pdf.mjs (run before every build) fails when the hash no longer matches.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const pdfPath = join(repo, 'app/public/resume/Sean-Kenneth-Doherty-Resume.pdf');

/** The résumé content and the files that render it. Any edit to these needs a new PDF. */
function inputFiles() {
  const components = readdirSync(join(repo, 'app/src/components/resume'))
    .filter((name) => name.endsWith('.tsx'))
    .map((name) => `app/src/components/resume/${name}`);
  return [
    'app/src/lib/content/resume.ts',
    'app/src/app/resume/page.tsx',
    'app/src/app/resume/resume.css',
    'app/src/app/globals.css',
    'app/src/app/layout.tsx',
    'app/tailwind.config.js',
    'scripts/build-resume-pdf.mjs',
    ...components,
  ].sort();
}

export function inputsHash() {
  const hash = createHash('sha256');
  for (const file of inputFiles()) {
    // Normalize line endings so a Windows checkout hashes the same as Linux.
    hash.update(`${file}\n${readFileSync(join(repo, file), 'utf8').replace(/\r\n/g, '\n')}\n`);
  }
  return hash.digest('hex');
}

/** Appends a standard PDF incremental update storing a custom /ResumeInputsSha256 key in Info. */
export function stampPdf(pdf, hash) {
  const text = pdf.toString('latin1');
  const trailer = text.slice(text.lastIndexOf('trailer'), text.lastIndexOf('startxref'));
  const info = trailer.match(/\/Info (\d+) (\d+) R/);
  const size = trailer.match(/\/Size (\d+)/);
  const root = trailer.match(/\/Root (\d+ \d+ R)/);
  if (!info || !size || !root) throw new Error('Unexpected PDF trailer; cannot stamp the résumé PDF.');
  const [, num, gen] = info;

  const objectAt = text.search(new RegExp(`(^|[\\r\\n])${num} ${gen} obj`));
  const dict = text.slice(text.indexOf('<<', objectAt), text.indexOf('endobj', objectAt)).trim();
  const stamped = `${dict.replace(/\/ResumeInputsSha256 \([^)]*\)/, '').replace(/>>$/, '')}\n/ResumeInputsSha256 (${hash})>>`;

  const object = `\n${num} ${gen} obj\n${stamped}\nendobj\n`;
  const objectOffset = pdf.length + 1;
  const xrefOffset = pdf.length + Buffer.byteLength(object, 'latin1');
  const prev = text.slice(text.lastIndexOf('startxref') + 'startxref'.length).trim().split(/\s/)[0];
  const xref =
    `xref\n${num} 1\n${String(objectOffset).padStart(10, '0')} ${gen.padStart(5, '0')} n \n` +
    `trailer\n<</Size ${size[1]}\n/Root ${root[1]}\n/Info ${num} ${gen} R\n/Prev ${prev}>>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.concat([pdf, Buffer.from(object + xref, 'latin1')]);
}

export function readStamp(pdf) {
  const matches = [...pdf.toString('latin1').matchAll(/\/ResumeInputsSha256 \(([0-9a-f]{64})\)/g)];
  return matches.at(-1)?.[1] ?? null;
}
