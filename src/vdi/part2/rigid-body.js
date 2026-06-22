/**
 * VDI 2230-2 rigid-body first-pass load distribution.
 *
 * Coordinate system:
 * - x/y: bolt coordinates relative to any origin; the centroid is removed.
 * - Fz: positive tensile load.
 * - Mx: positive tension on the +y side.
 * - My: positive tension on the +x side.
 * - Mz: positive counter-clockwise in-plane torque.
 *
 * This is a rigid-body screening method. It does not model plate elasticity,
 * contact opening, prying, nonlinear contact, or unequal bolt stiffness.
 */
function calculateRigidBodyBoltLoads(input) {
  var bolts = input.bolts || [];
  if (bolts.length < 2) throw new Error('至少需要两个螺栓坐标');

  var n = bolts.length;
  var cx = bolts.reduce(function(sum, b) { return sum + b.x; }, 0) / n;
  var cy = bolts.reduce(function(sum, b) { return sum + b.y; }, 0) / n;
  var centered = bolts.map(function(b, index) {
    var x = b.x - cx;
    var y = b.y - cy;
    return { index:index + 1, x:x, y:y, r2:x*x + y*y };
  });

  var sumX2 = centered.reduce(function(sum, b) { return sum + b.x*b.x; }, 0);
  var sumY2 = centered.reduce(function(sum, b) { return sum + b.y*b.y; }, 0);
  var sumR2 = centered.reduce(function(sum, b) { return sum + b.r2; }, 0);
  var Fx = Number(input.Fx) || 0;
  var Fy = Number(input.Fy) || 0;
  var Fz = Number(input.Fz) || 0;
  var Mx = Number(input.Mx) || 0;
  var My = Number(input.My) || 0;
  var Mz = Number(input.Mz) || 0;

  if (Math.abs(Mx) > 0 && sumY2 <= 1e-12) throw new Error('螺栓组没有Y向间距，无法承受Mx');
  if (Math.abs(My) > 0 && sumX2 <= 1e-12) throw new Error('螺栓组没有X向间距，无法承受My');
  if (Math.abs(Mz) > 0 && sumR2 <= 1e-12) throw new Error('螺栓坐标重合，无法承受Mz');

  var loads = centered.map(function(b) {
    var axial = Fz / n;
    if (sumY2 > 1e-12) axial += Mx * b.y / sumY2;
    if (sumX2 > 1e-12) axial += My * b.x / sumX2;

    var shearX = Fx / n;
    var shearY = Fy / n;
    if (sumR2 > 1e-12) {
      shearX += -Mz * b.y / sumR2;
      shearY +=  Mz * b.x / sumR2;
    }
    var shear = Math.hypot(shearX, shearY);
    return {
      index:b.index, x:b.x, y:b.y,
      axial:axial, shearX:shearX, shearY:shearY, shear:shear
    };
  });

  var maxAxial = Math.max.apply(null, loads.map(function(b) { return Math.max(0, b.axial); }).concat([1]));
  var maxShear = Math.max.apply(null, loads.map(function(b) { return b.shear; }).concat([1]));
  loads.forEach(function(b) {
    b.combinedIndex = Math.hypot(Math.max(0, b.axial) / maxAxial, b.shear / maxShear);
  });

  var critical = loads.reduce(function(a, b) {
    return b.combinedIndex > a.combinedIndex ? b : a;
  }, loads[0]);

  return {
    centroid:{x:cx, y:cy},
    properties:{sumX2:sumX2, sumY2:sumY2, sumR2:sumR2},
    loads:loads,
    critical:critical
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { calculateRigidBodyBoltLoads: calculateRigidBodyBoltLoads };
}

