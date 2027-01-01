#!/usr/bin/env node
/*
 * 全项目去头像回归测试。
 * LuCI、README、在线文档站、文档站脚本/样式及仓库分发文件均不得重新引入头像。
 * 四张 character-*.webp 与 triangle-grid 背景素材必须继续保留。
 */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(root, p));

const js = read('htdocs/luci-static/resources/mt5700d/mt5700.js');
assert.doesNotMatch(js, /syncMascots|api\.mascot|mt-mascot-(?:speech-wrap|avatar|img)|mascot\.png|mt5700-hero-art/,
	'LuCI 页面不得包含看板娘创建、同步或头像资源引用');
assert.match(js, /function buildHero\(args\)/, '必须保留 Hero 标题卡构建函数');
assert.match(js, /mt5700-hero-title/, '必须保留 Hero 标题');
assert.match(js, /function syncHero\(page\)/, '必须保留 Hero 模式同步');
assert.match(js, /function bindMode\(\)/, '必须保留普通/极简模式切换监听');
const pageIdx = js.indexOf('api.page = function');
assert.ok(pageIdx >= 0, 'api.page 必须存在');
const pageBody = js.slice(pageIdx, pageIdx + 2000);
assert.match(pageBody, /syncHero\(node\);/, 'api.page 必须初始化 Hero 标题卡');
assert.doesNotMatch(pageBody, /syncMascots|api\.mascot/, 'api.page 不得初始化头像');
const modeIdx = js.indexOf('function bindMode()');
const modeBody = js.slice(modeIdx, modeIdx + 1200);
assert.match(modeBody, /syncHero\(pages\[i\]\)/, '模式切换时必须继续同步 Hero 标题卡');
assert.doesNotMatch(modeBody, /syncMascots|api\.mascot/, '模式切换监听不得同步头像');

const readme = read('README.md');
const docs = read('docs/index.html');
const docsJs = read('docs/assets/app.js');
const docsCss = read('docs/assets/style.css');
assert.doesNotMatch(readme, /images\/mascot\.png|英雄区头像|看板娘/, 'README 不得再展示或引用头像');
assert.doesNotMatch(docs, /images\/mascot\.png|mascot-card|mascot-avatar|mascotSpeech|看板娘/, '在线文档 HTML 不得包含头像卡片');
assert.doesNotMatch(docsJs, /MASCOT_LINES|initMascot|mascotAvatarBtn|mascotPokeBtn|mascotSpeech/, '在线文档脚本不得保留头像交互');
assert.doesNotMatch(docsCss, /\.mascot-(?:card|avatar|dot|meta|head|name|poke|speech)/, '在线文档样式不得保留头像组件');
assert.ok(!exists('docs/images/mascot.png'), '文档站头像文件必须从仓库删除');
assert.ok(!exists('htdocs/luci-static/resources/mt5700d/mascot.png'), 'LuCI 头像文件必须从仓库删除');

[
	'character-pc-light.webp',
	'character-pc-dark.webp',
	'character-mobile-light.webp',
	'character-mobile-dark.webp',
	'triangle-grid-light.webp',
	'triangle-grid-dark.webp'
].forEach((name) => {
	assert.ok(exists('htdocs/luci-static/resources/mt5700d/bg/' + name), name + ' 背景素材必须保留');
});

console.log('全项目去头像检查通过：LuCI、README、在线文档及分发文件无头像，六张自定义背景素材保留。');
