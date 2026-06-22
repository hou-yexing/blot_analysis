const test = require('node:test');
const assert = require('node:assert/strict');
const {
  calculateRigidBodyBoltLoads,
} = require('../../src/vdi/part2/rigid-body.js');

const square = [
  { x: -50, y: -40 },
  { x:  50, y: -40 },
  { x:  50, y:  40 },
  { x: -50, y:  40 },
];

function close(actual, expected, tolerance = 1e-8) {
  assert.ok(Math.abs(actual - expected) <= tolerance,
    `${actual} differs from ${expected}`);
}

test('pure axial load is distributed equally', () => {
  const result = calculateRigidBodyBoltLoads({ bolts: square, Fz: 40000 });
  result.loads.forEach((bolt) => close(bolt.axial, 10000));
});

test('resultants satisfy force and moment equilibrium', () => {
  const input = {
    bolts: square,
    Fx: 12000,
    Fy: -8000,
    Fz: 40000,
    Mx: 800000,
    My: 1000000,
    Mz: 400000,
  };
  const result = calculateRigidBodyBoltLoads(input);
  const sum = result.loads.reduce((acc, bolt) => {
    acc.fx += bolt.shearX;
    acc.fy += bolt.shearY;
    acc.fz += bolt.axial;
    acc.mx += bolt.axial * bolt.y;
    acc.my += bolt.axial * bolt.x;
    acc.mz += bolt.x * bolt.shearY - bolt.y * bolt.shearX;
    return acc;
  }, { fx:0, fy:0, fz:0, mx:0, my:0, mz:0 });

  close(sum.fx, input.Fx);
  close(sum.fy, input.Fy);
  close(sum.fz, input.Fz);
  close(sum.mx, input.Mx);
  close(sum.my, input.My);
  close(sum.mz, input.Mz);
});

test('invalid geometry is rejected for the requested moment', () => {
  assert.throws(() => calculateRigidBodyBoltLoads({
    bolts: [{x:0,y:0}, {x:10,y:0}],
    Mx: 1000,
  }), /Y向间距/);
});

