'use strict';
// しおりの画面の v3（yorozu-plans D2215 の 6・D2223・Q-2578）: 皮の順、並びは今のまま、面に「印刷プレビューを見る」が 1 つ（見本を開いてそこへ。アドレスは書き換えない）、
// 紙の字は画面の皮に引きずられない
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const html = read('index.html'), css = read('style.css'), main = read('main.js');
const at = (s) => { const i = html.indexOf(s); assert.ok(i > 0, s); return i; };

test('頭・面・脚が v3。分野の色は持たない', () => {
  assert.ok(at('href="./style.css"') < at('href="./skin-v3.css"'));
  assert.match(html, /<header class="v3-head">\s*<a class="v3-logo"/);
  assert.match(html, /<main class="v3-sheet">\s*<div class="v3-out">\s*<h1>/);
  assert.match(html, /<footer class="v3-foot">/);
  assert.doesNotMatch(html, /app-header|app-main|app-footer|data-field|→<\/a>/);
  assert.ok(html.includes('<script src="./screen-v3.js"></script>'), '探す窓の script');
});

test('面に「印刷プレビューを見る」が 1 つ。見本の所（#preview）を指す', () => {
  const face = html.slice(at('<div class="v3-out">'), html.indexOf('</div>', at('<div class="v3-out">')));
  assert.deepEqual([...face.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map((m) => [m[1], m[2]]), [['#preview', '印刷プレビューを見る']]);
  assert.equal(face.includes('登録不要'), false);
  assert.equal(html.split('印刷プレビューを見る').length, 2);
  assert.match(html, /<div id="preview"[^>]*tabindex="-1"[^>]*hidden>/);
});

test('押すと見本を開いてから動く。共有リンクが使う # は書き換えない', () => {
  const i = main.indexOf("$('to-preview').addEventListener");
  const body = main.slice(i, main.indexOf('\n  });', i));
  assert.ok(i > 0 && body.includes('e.preventDefault()') && body.includes('togglePreview(true)') && body.includes('scrollIntoView'));
  assert.doesNotMatch(body, /location|history/);
});

test('紙は太さ・折り方・見出しの行の高さを自分で持つ（ページ割りが皮で変わらない）', () => {
  const paper = css.match(/^\.paper \{([^}]*)\}/m)[1];
  for (const k of ['line-height: 1.5', 'font-weight: 400', 'word-break: normal', 'overflow-wrap: normal']) assert.ok(paper.includes(k), k);
  assert.match(css, /^\.paper :is\(h1, h2, h3\) \{ font-weight: 800; line-height: 1\.4;/m);
});
