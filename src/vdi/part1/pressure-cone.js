function calculateDsvPressureCone(input) {
  const lK = Number(input.lK);
  const dwm = Number(input.dwm);
  const baseDiameter = Number(input.baseDiameter);
  const equivalentOuterDiameter = Number(input.equivalentOuterDiameter);
  if (!(lK > 0 && dwm > 0 && baseDiameter > 0 && equivalentOuterDiameter > 0)) {
    throw new Error('pressure-cone inputs must be positive');
  }
  const betaL = lK / dwm;
  const y = equivalentOuterDiameter / dwm;
  const tanPhiD = 0.362 + 0.032 * Math.log(betaL / 2) + 0.153 * Math.log(y);
  const limitingDiameter = baseDiameter + lK * tanPhiD;
  return { betaL, y, tanPhiD, limitingDiameter };
}

module.exports = { calculateDsvPressureCone };
