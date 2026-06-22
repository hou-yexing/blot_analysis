const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('VDI 2230螺栓连接计算器 V2.0.0.html', 'utf8');

test('uses one notification manager with compatibility wrapper', () => {
  assert.match(html, /var NotificationManager = \(function\(\)/);
  assert.match(html, /var maxVisible = 3/);
  assert.match(html, /var dedupeWindow = 10000/);
  assert.match(html, /var recent = \{\}/);
  assert.match(html, /recentDuplicate \? prior\.count\+1 : 1/);
  assert.match(html, /function notify\(message, severity, options\)/);
  assert.match(html, /function showToast\(msg, type, duration\)[\s\S]*return notify\(msg, type/);
});

test('notifications are accessible, dismissible, and severity timed', () => {
  assert.match(html, /event\.key === 'Escape'/);
  assert.match(html, /severity === 'error' \? 'assertive' : 'polite'/);
  assert.match(html, /severity === 'success' \? 2000 : severity === 'warning' \? 5000/);
  assert.match(html, /persistent:options\.persistent !== undefined \? !!options\.persistent : severity === 'error'/);
});

test('recalculation banner is debounced and remembers dismissal per input version', () => {
  assert.match(html, /UIState\.recalcTimer = setTimeout\(updateRecalcBanner, 400\)/);
  assert.match(html, /function dismissRecalcBanner\(\)/);
  assert.match(html, /UIState\.dismissedRecalcVersion = UIState\.currentInputSignature/);
});

test('only the first eligible successful calculation scrolls and reduced motion is honored', () => {
  assert.match(html, /!UIState\.hasCompletedFirstCalculation && !UIState\.suppressNextAutoScroll/);
  assert.match(html, /prefers-reduced-motion: reduce/);
  assert.doesNotMatch(html, /fa\.scrollIntoView/);
});

test('parameter warnings remain inline and native alert is not used', () => {
  assert.match(html, /warnings = Array\.from\(new Set\(warnings\)\)/);
  assert.match(html, /setInlineFieldNotice\('nutType'/);
  assert.doesNotMatch(html, /\balert\(/);
});
