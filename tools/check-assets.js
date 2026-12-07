#!/usr/bin/env node
/**
 * Asset consistency guard.
 *
 * Two failures this catches, both of which have shipped before:
 *
 *  1. A stale cached app.js paired with fresh index.html. The HTML gained a
 *     new #clinical-grid that the old script never filled, so the section
 *     rendered its header and nothing else. Fixed by content-hashing the
 *     ?v= params — this script fails the build if they drift.
 *
 *  2. Content that is invisible without JavaScript. Cards used to start at
 *     opacity:0 and rely on an IntersectionObserver to reveal them; if the
 *     observer never fired the grid stayed blank. Cards are now visible by
 *     default and only hidden behind .js-anim.
 */
const fs = require('fs');
const crypto = require('crypto');

const hash = (p) => crypto.createHash('md5').update(fs.readFileSync(p)).digest('hex').slice(0, 8);
const read = (p) => fs.readFileSync(p, 'utf8');

const problems = [];

// 1. every ?v= in index.html must match the file it references
const html = read('index.html');
const assets = [
  ['assets/styles.css', /assets\/styles\.css\?v=([a-f0-9]+)/],
  ['src/data.js', /src\/data\.js\?v=([a-f0-9]+)/],
  ['assets/app.js', /assets\/app\.js\?v=([a-f0-9]+)/]
];
for (const [file, re] of assets) {
  const m = html.match(re);
  if (!m) { problems.push(`${file}: no ?v= hash in index.html`); continue; }
  const actual = hash(file);
  if (m[1] !== actual) {
    problems.push(`${file}: ?v=${m[1]} but file is ${actual} — run: node tools/check-assets.js --fix`);
  }
}

// 2. cards must not be hidden without JS
const css = read('assets/styles.css');
const baseCard = css.match(/\.card \{([\s\S]*?)\n\}/);
if (baseCard && /opacity:\s*0/.test(baseCard[1])) {
  problems.push('.card base rule hides content (opacity:0) without JS — gate it behind .js-anim');
}
if (!/\.js-anim \.card \{/.test(css)) {
  problems.push('missing .js-anim gate — entrance animation must be opt-in');
}

// 3. ids the JS writes into must exist in the HTML
const app = read('assets/app.js');
for (const sel of ['#clinical-grid', '#clinical-section', '#grid']) {
  if (app.includes(`'${sel}'`) && !html.includes(`id="${sel.slice(1)}"`)) {
    problems.push(`app.js references ${sel} but index.html has no such element`);
  }
}

if (process.argv.includes('--fix')) {
  let out = html;
  for (const [file, re] of assets) {
    out = out.replace(re, `${re.source.split('?')[0]}?v=${hash(file)}`.replace(/\\/g, ''));
  }
  fs.writeFileSync('index.html', out);
  console.log('index.html: version params refreshed');
  process.exit(0);
}

if (problems.length) {
  console.error('ASSET CHECK FAILED\n' + problems.map(p => '  ✗ ' + p).join('\n'));
  process.exit(1);
}
console.log('asset check: ok (' + assets.map(([f]) => f + '=' + hash(f)).join(', ') + ')');
