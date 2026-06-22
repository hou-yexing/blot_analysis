const fs = require('node:fs');
const vm = require('node:vm');

const releases = [
  'VDI 2230螺栓连接计算器 V2.0.0.html',
  '螺纹紧固件尺寸大全 V1.2.0版.html',
];

let failed = false;
for (const file of releases) {
  if (!fs.existsSync(file)) {
    console.error(`missing: ${file}`);
    failed = true;
    continue;
  }
  const html = fs.readFileSync(file, 'utf8');
  const match = html.match(/<script>([\s\S]*?)<\/script>/);
  if (!match) {
    console.error(`script not found: ${file}`);
    failed = true;
    continue;
  }
  try {
    new vm.Script(match[1], { filename: file });
  } catch (error) {
    console.error(error.message);
    failed = true;
  }
  if (/作者|徐瑞锋|meta name="author"/i.test(html)) {
    console.error(`author information remains: ${file}`);
    failed = true;
  }
}

if (failed) process.exit(1);
console.log('release verification passed');
