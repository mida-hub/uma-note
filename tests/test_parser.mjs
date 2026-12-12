import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

// ブラウザ用の data.js と app.js をサンドボックスで読み込む
const sandbox = {
  window: {},
  document: {
    addEventListener: () => {},
    getElementById: () => ({}),
    querySelectorAll: () => [],
  },
  console,
  setTimeout,
};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(new URL('../data.js', import.meta.url), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8'), sandbox);

const { parseJraRaceMeta, parseJraText } = sandbox;

test('parseJraRaceMeta: スペース入り距離・グレード・競馬場を抽出できる', () => {
  const header = `
    2026年12月13日（日曜） 5回阪神4日
    11レース
    第78回 阪神ジュベナイルフィリーズ GⅠ
    コース：1,600 メートル （芝・右 外）
    枠1白 1
  `;
  const meta = parseJraRaceMeta(header);
  assert.equal(meta.course, '阪神');
  assert.equal(meta.surface, '芝');
  assert.equal(meta.distance, 1600);
  assert.equal(meta.grade, 'GⅠ');
  assert.match(meta.name, /阪神ジュベナイルフィリーズ/);
});

test('parseJraRaceMeta: ダート1800mを抽出できる', () => {
  const header = `
    4回中京2日
    第27回 チャンピオンズカップ GⅠ
    コース：1,800 メートル （ダート・左）
    枠1白 1
  `;
  const meta = parseJraRaceMeta(header);
  assert.equal(meta.course, '中京');
  assert.equal(meta.surface, 'ダ');
  assert.equal(meta.distance, 1800);
});

test('parseJraText: 馬名・母馬名（重複除去）・脚質を正しくパースできる', () => {
  const sample = `
枠1白\t1
ラヴァンダ
33.6
(12番人気)
父：シルバーステート
母：ゴッドパイレーツ (母の父：ベーカバド)
56.0kg
岩田 望来
2026年10月11日\t東京
アイルランド\tGⅡ
3着\t16頭11番
1800芝
1:44.9
良
10\t9\t11
3F 33.6
  `;
  const horses = parseJraText(sample);
  assert.equal(horses.length, 1);
  const h = horses[0];
  assert.equal(h.waku, 1);
  assert.equal(h.num, 1);
  assert.equal(h.name, 'ラヴァンダ');
  assert.equal(h.jockey, '岩田 望来');
  assert.equal(h.sire.name, 'シルバーステート');
  assert.equal(h.dam, 'ゴッドパイレーツ');
  assert.equal(h.broodmareSire.name, 'ベーカバド');
  assert.ok(h.tags.includes('差し'));
});
