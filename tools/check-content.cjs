#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const yaml = require('js-yaml');
const root = path.resolve(__dirname, '..');
const errors = [];
const warnings = [];
const check = (ok, message) => { if (!ok) errors.push(message); };
// Pixel size from a PNG, JPEG or WebP header (no image library needed).
function imageSize(file) {
  const b = fs.readFileSync(file);
  if (b.toString('ascii', 1, 4) === 'PNG') return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  if (b.toString('ascii', 8, 12) === 'WEBP') {
    const kind = b.toString('ascii', 12, 16);
    if (kind === 'VP8X') return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
    if (kind === 'VP8 ') return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
    if (kind === 'VP8L') { const v = b.readUInt32LE(21); return { width: 1 + (v & 0x3fff), height: 1 + ((v >> 14) & 0x3fff) }; }
  }
  if (b[0] === 0xff && b[1] === 0xd8) for (let i = 2; i < b.length;) {
    const marker = b[i + 1], length = b.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
    i += 2 + length;
  }
  return null;
}
// Stranger Stats covers share the 13:7 card frame (3.25 x 1.75 in, the ACS TOC format).
function coverShape(value, file) {
  if (typeof value !== 'string' || !value.startsWith('/')) return;
  const local = ['source', 'themes/matery/source'].map(base => path.join(root, base, value.slice(1))).find(fs.existsSync);
  const size = local && imageSize(local);
  if (size && Math.abs(size.width / size.height - 13 / 7) > 0.02) warnings.push(`${file}: cover is ${size.width}x${size.height} (${(size.width / size.height).toFixed(2)}:1); Stranger Stats covers should be 13:7, e.g. 1950x1050`);
}
const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory()
  ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
function frontMatter(file) {
  const text = fs.readFileSync(file, 'utf8');
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) throw new Error('Missing YAML front matter');
  return { data: yaml.load(match[1]), body: text.slice(match[0].length) };
}
function featureFields(item, file) {
  check(item.featured === undefined || typeof item.featured === 'boolean', `${file}: featured must be true/false, not a quoted string`);
  check(item.featured_order === undefined || Number.isInteger(item.featured_order) && item.featured_order > 0, `${file}: featured_order must be a positive integer`);
}
function image(value, alt, file) {
  if (!value) return;
  check(typeof value === 'string', `${file}: image must be a path or HTTPS URL`);
  if (typeof value !== 'string') return;
  check(typeof alt === 'string' && alt.trim().length > 0, `${file}: image needs alt text`);
  if (value.startsWith('https://')) return;
  check(value.startsWith('/') && !value.startsWith('//'), `${file}: image needs a root-relative path or HTTPS URL`);
  const relative = value.replace(/^\//, '');
  check(['source', 'themes/matery/source'].some(base => fs.existsSync(path.join(root, base, relative))), `${file}: image file does not exist: ${value}`);
}
let postCount = 0;
for (const folder of ['_posts', '_drafts']) for (const file of walk(path.join(root, 'source', folder)).filter(file => file.endsWith('.md'))) {
  const name = path.relative(root, file);
  try {
    const { data, body } = frontMatter(file);
    check(typeof data.title === 'string' && data.title.trim(), `${name}: title required`);
    check(data.date && Number.isFinite(new Date(data.date).valueOf()), `${name}: valid date required`);
    featureFields(data, name);
    for (const field of ['card_title', 'summary', 'cover', 'cover_alt']) check(data[field] === undefined || typeof data[field] === 'string', `${name}: ${field} must be a string`);
    check(data.series_number === undefined || Number.isInteger(data.series_number) && data.series_number > 0, `${name}: series_number must be a positive integer`);
    image(data.cover, data.cover_alt, name);
    const tagVocab = yaml.load(fs.readFileSync(path.join(root, 'source/_data/tags.yml'), 'utf8'));
    const tagList = [].concat(data.tags || []);
    if ([].concat(data.categories || []).includes('Stranger Stats')) {
      check(tagList.length >= 1 && tagList.length <= 2, `${name}: Stranger Stats posts take 1-2 topic tags`);
      for (const tag of tagList) check(tag in (tagVocab.stranger_stats || {}), `${name}: tag "${tag}" is not in source/_data/tags.yml (stranger_stats)`);
    } else for (const tag of tagList) check(tag in { ...(tagVocab.stranger_stats || {}), ...(tagVocab.other || {}) }, `${name}: tag "${tag}" is not in source/_data/tags.yml`);
    if ([].concat(data.categories || []).includes('Stranger Stats')) coverShape(data.cover, name);
    for (const match of body.matchAll(/{%\s*htmlblock\s+([^\s%]+)\s*%}/g)) check(fs.existsSync(path.join(root, 'source/_html_blocks', match[1] + '.html')), `${name}: missing HTML block ${match[1]}`);
    postCount++;
  } catch (error) { errors.push(`${name}: ${error.message}`); }
}
const papers = JSON.parse(fs.readFileSync(path.join(root, 'source/_data/research.json'), 'utf8')).papers;
const ids = new Set();
for (const paper of papers) {
  const name = `research:${paper.id || '(missing id)'}`;
  check(typeof paper.id === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(paper.id), `${name}: use a stable lowercase hyphenated id`);
  check(!ids.has(paper.id), `${name}: duplicate id`); ids.add(paper.id);
  for (const field of ['title', 'authors', 'venue', 'doi', 'headline', 'summary', 'topic']) check(typeof paper[field] === 'string' && paper[field].trim(), `${name}: ${field} required`);
  check(Number.isInteger(paper.year), `${name}: year must be an integer`);
  check(paper.status === 'Published', `${name}: this collection is for published papers only`);
  check(typeof paper.url === 'string' && paper.url.startsWith('https://'), `${name}: HTTPS paper URL required`);
  const vocabulary = yaml.load(fs.readFileSync(path.join(root, 'source/_data/keywords.yml'), 'utf8')).keywords;
  check(Array.isArray(paper.keywords) && paper.keywords.length > 0, `${name}: keywords list required (see source/_data/keywords.yml)`);
  for (const word of paper.keywords || []) check(word in vocabulary, `${name}: keyword "${word}" is not in source/_data/keywords.yml`);
  featureFields(paper, name); image(paper.image, paper.image_alt, name);
  if (paper.loop) {
    check(/^\/portfolio\/loops\/[\w-]+$/.test(paper.loop), `${name}: loop must be /portfolio/loops/<name> without extension`);
    check(typeof paper.loop_alt === 'string' && paper.loop_alt.trim(), `${name}: loop needs loop_alt`);
    for (const end of ['light.mp4', 'dark.mp4', 'light-small.mp4', 'dark-small.mp4', 'light.png', 'dark.png']) check(fs.existsSync(path.join(root, 'themes/matery/source', `${paper.loop}-${end}`)), `${name}: missing ${paper.loop}-${end}`);
  }
  if (paper.image) {
    check(typeof paper.image_source === 'string' && paper.image_source.startsWith('https://'), `${name}: image source URL required`);
    check(typeof paper.image_type === 'string' && paper.image_type.trim(), `${name}: identify image type`);
  }
}
const settings = yaml.load(fs.readFileSync(path.join(root, 'source/_data/portfolio.yml'), 'utf8'));
for (const key of ['post_limit', 'research_limit']) check(Number.isInteger(settings.homepage?.[key]) && settings.homepage[key] > 0, `portfolio.homepage.${key}: positive integer required`);
image(settings.stranger_stats?.default_cover, settings.stranger_stats?.default_cover_alt, 'portfolio.stranger_stats');
const keywordVocab = yaml.load(fs.readFileSync(path.join(root, 'source/_data/keywords.yml'), 'utf8')).keywords;
for (const word of settings.research?.banner_keywords || []) check(word in keywordVocab, `portfolio.research.banner_keywords: "${word}" is not in keywords.yml`);
if (warnings.length) console.warn('Warnings:\n  ' + warnings.join('\n  '));
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log(`Content metadata verified: ${postCount} posts/drafts and ${papers.length} papers; feature fields, images and HTML blocks valid.`);
