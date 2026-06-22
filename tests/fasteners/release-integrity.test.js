const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('螺纹紧固件尺寸大全 V1.2.0版.html', 'utf8');

test('bolt standards no longer silently map to GB/T 5782', () => {
  assert.match(html, /'5780':BOLT_5780/);
  assert.match(html, /'5781':BOLT_5781/);
  assert.match(html, /'5782':BOLT_5782/);
  assert.match(html, /'5783':BOLT_5783/);
  assert.match(html, /'5785':BOLT_5785/);
  assert.match(html, /'70_1':HEX_SOCKET_SCREW/);
  assert.doesNotMatch(html, /case '5780':a=BOLT_5782/);
});

test('print report contains the active data panel and valid heading markup', () => {
  assert.match(html, /当前面板数据<\/div>'\+panel\.innerHTML/);
  assert.doesNotMatch(html, /当前面板数据<\/d;color/);
});

