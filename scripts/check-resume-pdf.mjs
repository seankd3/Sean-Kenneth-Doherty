#!/usr/bin/env node
/** Fails (exit 1) when the committed résumé PDF was printed from different résumé files. Runs as `prebuild`. */
import { existsSync, readFileSync } from 'node:fs';
import { inputsHash, pdfPath, readStamp } from './resume-pdf-stamp.mjs';

const stamp = existsSync(pdfPath) ? readStamp(readFileSync(pdfPath)) : null;
const expected = inputsHash();

if (stamp !== expected) {
  console.error(
    `The résumé PDF is out of date with the /resume/ page sources.\n` +
      `  PDF stamp: ${stamp ?? 'missing'}\n  expected:  ${expected}\n` +
      `Fix: in app/, run \`npm run dev\`, then \`npm run resume-pdf\` in another terminal, and commit the PDF.`,
  );
  process.exit(1);
}
console.log('Résumé PDF matches its sources.');
