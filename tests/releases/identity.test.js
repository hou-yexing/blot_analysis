const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

for (const file of [
  'VDI 2230螺栓连接计算器 V2.0.0.html',
  '螺纹紧固件尺寸大全 V1.2.0版.html',
]) {
  test(`${file} contains no personal authorship metadata`, () => {
    const html = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(html, /作者|徐瑞锋|meta name="author"/i);
  });
}

