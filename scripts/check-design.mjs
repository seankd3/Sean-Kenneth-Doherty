#!/usr/bin/env node
/**
 * Holds the site to its design system (tailwind.config.js, globals.css):
 * one typeface (the serif and gold only for Sean's name on the home page), three
 * sizes, no bold, no eyebrows, color tokens only, one icon
 * set, and no middle dots or arrow symbols in anything a visitor reads.
 *
 *   node scripts/check-design.mjs         # source (runs before every build)
 *   node scripts/check-design.mjs --out   # built pages in app/out (after every build)
 *
 * Exits non-zero with file:line for every violation.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SRC = path.join(ROOT, 'app/src');
const OUT = path.join(ROOT, 'app/out');

/** Characters a visitor never sees: middle dots, bullets and arrows. */
const BANNED_CHARS = /[\u00B7\u2022\u2219\u22C5\u2190-\u21FF\u2794\u2799-\u27BF\u27F5-\u27FF\u2039\u203A\u00AB\u00BB]/u;

const SOURCE_RULES = [
  [BANNED_CHARS, 'middle dot or arrow symbol'],
  [/\bfont-(thin|extralight|light|semibold|bold|extrabold|black)\b/, 'weight outside normal/medium'],
  [/\bfont-(serif|mono|wedding-display|wedding-body|aerospace-display|aerospace-body)\b/, 'second typeface'],
  [/\btext-(xs|sm|base|lg|xl|[2-9]xl)\b/, 'type size outside small/body/display'],
  [/\btext-\[(\d|clamp|calc|var\(--font)/, 'arbitrary type size'],
  [/(^|[\s"'`])(uppercase|tracking-[\w[\].-]+|leading-\[)/, 'eyebrow styling (uppercase or tracking)'],
  [/-\[(#|rgba?\(|hsla?\()/, 'raw color instead of a token'],
  [/\[var\(--(?!radix|reveal)/, 'CSS variable in a class (use a token class like text-ink)'],
  [/\b(bg|text|border|from|via|to|ring|outline|decoration|fill|stroke|divide|placeholder|shadow|caret|accent)-(white|black|(gray|zinc|neutral|stone|slate|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d+)\b/, 'palette color instead of a token'],
  [/\b(fontSize|fontWeight|fontFamily|letterSpacing|textTransform|textShadow)\s*:/, 'inline type style'],
  [/from ['"]lucide-react['"]/, 'Lucide icon (use components/Icon)'],
];
const CSS_RULES = [
  [BANNED_CHARS, 'middle dot or arrow symbol'],
  [/text-transform:\s*uppercase/, 'uppercase text'],
  [/letter-spacing:\s*(?!0[;\s]|normal)/, 'letter spacing'],
  [/font-weight:\s*(bold|bolder|[6-9]00)/, 'bold weight'],
  [/font-family:/, 'second typeface (fonts come from tailwind.config.js)'],
  [/font-size:\s*(?!inherit)/, 'type size outside the scale'],
  [/#[0-9a-fA-F]{3,8}\b(?![^{]*\{)/, 'raw color instead of a token'],
];

function walk(dir, keep, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, keep, out);
    else if (keep(p)) out.push(p);
  }
  return out;
}

const problems = [];
const report = (file, line, what, text) =>
  problems.push(`${path.relative(ROOT, file)}:${line}  ${what}: ${text.trim().slice(0, 120)}`);

function checkSource() {
  const files = walk(SRC, (p) => /\.(tsx?|css)$/.test(p));
  for (const file of files) {
    const rel = path.relative(SRC, file);
    const isCss = file.endsWith('.css');
    // globals.css defines the tokens; the print fallback may name paper colors.
    const rules = isCss ? CSS_RULES.filter(([, w]) => rel !== 'app/globals.css' || w === 'middle dot or arrow symbol' || w === 'uppercase text') : SOURCE_RULES;
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    lines.forEach((text, i) => {
      for (const [re, what] of rules) if (re.test(text)) report(file, i + 1, what, text);
      if (/(^|[\s"'`:])(name-heading|[a-z]+-name-accent)\b/.test(text) && rel !== 'components/home/HomePage.tsx') {
        report(file, i + 1, "Sean's name style used outside the home page", text);
      }
      if (/from ['"]@phosphor-icons\//.test(text) && rel !== 'components/Icon.tsx') {
        report(file, i + 1, 'icon imported outside components/Icon.tsx', text);
      }
    });
  }
  return files.length;
}

function checkOut() {
  if (!fs.existsSync(OUT)) {
    console.error('app/out is missing: build first');
    process.exit(1);
  }
  // /play/ holds separately built games with their own design.
  const files = walk(OUT, (p) => p.endsWith('.html') && !path.relative(OUT, p).startsWith('play' + path.sep));
  for (const file of files) {
    const html = fs
      .readFileSync(file, 'utf8')
      .replace(/<script\b[\s\S]*?<\/script>/g, (m) => m.replace(/[^\n]/g, ''))
      .replace(/<style\b[\s\S]*?<\/style>/g, (m) => m.replace(/[^\n]/g, ''));
    html.split('\n').forEach((text, i) => {
      const m = text.match(new RegExp(`.{0,50}${BANNED_CHARS.source}.{0,50}`, 'u'));
      if (m) report(file, i + 1, 'middle dot or arrow symbol on the page', m[0].replace(/<[^>]*>/g, ' '));
    });
  }
  return files.length;
}

const n = process.argv.includes('--out') ? checkOut() : checkSource();
if (problems.length) {
  console.error(`Design check: ${problems.length} violation(s) in ${n} files\n` + problems.join('\n'));
  process.exit(1);
}
console.log(`Design check: ${n} files follow the design system.`);
