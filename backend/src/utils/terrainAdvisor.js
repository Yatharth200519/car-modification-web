/**
 * Indian Road Terrain Fitment Advisor
 * Evaluates Ground Clearance vs Indian Speed Breakers, Potholes & Monsoon Floods
 */

export function evaluateTerrainFitment(carId, suspensionType = 'stock', wheelSizeInch = 17, stockWheelSize = 17) {
  const stockGroundClearanceMap = {
    'thar-4x4': 226,
    'tata-nexon': 208,
    'swift-sport': 163,
    'verna-turbo': 170
  };

  const baseClearance = stockGroundClearanceMap[carId] || 170;

  // Suspension adjustment delta (in mm)
  let suspensionDeltaMm = 0;
  if (suspensionType === 'lowering-springs') suspensionDeltaMm = -35;
  else if (suspensionType === 'track-coilovers') suspensionDeltaMm = -50;
  else if (suspensionType === 'air-suspension') suspensionDeltaMm = -20; // Driving stance
  else if (suspensionType === 'offroad-lift') suspensionDeltaMm = +50;

  // Tyre profile delta (low-profile rubber reduces rolling radius slightly unless compensated)
  const wheelDeltaInch = wheelSizeInch - stockWheelSize;
  let tyreDeltaMm = 0;
  if (wheelDeltaInch > 0) {
    // Upsized wheels with low-profile tyres often have -5mm to +5mm net variation
    tyreDeltaMm = wheelDeltaInch * 2.5;
  }

  const effectiveClearanceMm = Math.max(90, baseClearance + suspensionDeltaMm + tyreDeltaMm);

  // Common Indian Road Hazards:
  // 1. Standard IRC (Indian Roads Congress) Speed Breaker: 100mm
  // 2. Unscientific City Hump (Bengaluru / Mumbai / Delhi): 150mm - 180mm
  // 3. Monsoon Pothole: 120mm - 140mm

  let scrapeRisk = 'LOW';
  let badgeColor = 'emerald';
  let warningMessage = 'Optimal clearance for Indian highways, speed breakers, and monsoon waterlogging.';

  if (effectiveClearanceMm < 130) {
    scrapeRisk = 'EXTREME';
    badgeColor = 'rose';
    warningMessage = `Ground clearance reduced to ${effectiveClearanceMm}mm! High probability of severe underbody/oil-sump scraping on Bengaluru & Mumbai unscientific speed breakers and monsoon potholes. Diagonal crawling mandatory.`;
  } else if (effectiveClearanceMm < 155) {
    scrapeRisk = 'HIGH';
    badgeColor = 'amber';
    warningMessage = `Ground clearance is ${effectiveClearanceMm}mm. Low profile setup requires cautious driving over tall speed humps and parking ramps to avoid front splitter or chassis scrape.`;
  } else if (effectiveClearanceMm >= 210) {
    scrapeRisk = 'NEGLIGIBLE';
    badgeColor = 'teal';
    warningMessage = `Massive ${effectiveClearanceMm}mm clearance! Ready for Ladakh trails, Western Ghats slush, broken rural roads, and torrential monsoon water wading.`;
  }

  return {
    baseClearanceMm: baseClearance,
    suspensionDeltaMm,
    tyreDeltaMm,
    effectiveClearanceMm,
    scrapeRisk,
    badgeColor,
    warningMessage,
    cityHumpClearanceMarginMm: effectiveClearanceMm - 150, // vs 150mm hump
    ircHumpClearanceMarginMm: effectiveClearanceMm - 100 // vs 100mm standard hump
  };
}
