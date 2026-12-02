'use strict';
// 型 A: <main> の最初の段落は答えの文。今の最初の段落（「▶ …」のリンク）は字を変えずにその後ろ。
// 足した回: yorozu-plans D976・Q-1191
// title・description・h1 は変えない（このテストは見ない。字は行のまま）
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const firstP = html => {
  const main = html.slice(html.indexOf('<main'));
  return { main, text: main.match(/<p\b[^>]*>([\s\S]*?)<\/p>/)[1] };
};

const PAGES = [
  ['guide.html',
    '旅のしおりは、表紙・行程・持ち物を入れて、A4 縦か A5 冊子で印刷します。A5 冊子は、A4 の紙の横向きに 2 ページずつ中綴じの順番で印刷するので、真ん中で山折りにし、紙が 2 枚以上なら折り目をホチキスで 2 か所とめます。',
    '<a href="./">▶ 旅のしおりメーカーを使う</a>'],
];

for (const [file, answer, link] of PAGES) {
  test(`型 A: ${file} の最初の段落は答えの文、リンクの段落はその後ろ`, () => {
    const { main, text } = firstP(read(file));
    assert.equal(text, answer);
    assert.ok(main.indexOf(link) > main.indexOf(answer));
  });
}
