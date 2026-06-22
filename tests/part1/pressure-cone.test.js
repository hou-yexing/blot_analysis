const test = require('node:test');
const assert = require('node:assert/strict');
const fixture = require('../standard-cases/vdi2230-part1-page161.json');
const {
  calculateDsvPressureCone,
} = require('../../src/vdi/part1/pressure-cone.js');

test('VDI 2230-1:2015 page 161 DSV pressure-cone example', () => {
  const result = calculateDsvPressureCone(fixture.inputs);
  for (const [key, expected] of Object.entries(fixture.expected)) {
    const tolerance = fixture.tolerances[key];
    assert.ok(Math.abs(result[key] - expected) <= tolerance,
      `${key}: ${result[key]} differs from ${expected}`);
  }
});

