/**
 * Indian Motor Vehicles Act (1988) & Central Motor Vehicles Rules (CMVR 1989)
 * Automotive Customization & RTO Compliance Engine
 */

export function evaluateRtoCompliance(buildConfig = {}) {
  const issues = [];
  const cautions = [];
  const approvals = [];

  const {
    windowTintVlt = 70, // Percentage VLT
    bullbarInstalled = false,
    exhaustType = 'stock', // 'stock' | 'sport-catback' | 'valvetronic' | 'straight-pipe-decat'
    paintFinish = 'metallic',
    isColorChanged = false,
    wheelSizeInch = 17,
    stockWheelSizeInch = 17,
    suspensionType = 'stock', // 'stock' | 'lowering-springs' | 'air-suspension' | 'offroad-lift'
    headlightType = 'bi-led', // 'halogen' | 'bi-led' | 'matrix-laser' | 'strobes'
    underbodyNeon = false
  } = buildConfig;

  // 1. Window Tint Evaluation (CMVR Rule 100(2) & Supreme Court Mandate)
  if (windowTintVlt < 50) {
    issues.push({
      category: 'Window Tint',
      rule: 'CMVR Rule 100(2) & Supreme Court of India Judgment',
      severity: 'CRITICAL',
      status: 'NON-COMPLIANT',
      description: `Selected VLT is ${windowTintVlt}%. The Supreme Court has banned sun-control film. Visual Light Transmission must be >= 70% for front/rear and >= 50% for side windows.`,
      penalty: '₹1,000 - ₹2,000 fine under MV Act Sec 177 + On-the-spot film peel order'
    });
  } else if (windowTintVlt < 70) {
    cautions.push({
      category: 'Window Tint',
      rule: 'CMVR Rule 100(2)',
      severity: 'WARNING',
      status: 'CAUTION',
      description: `Tint VLT is ${windowTintVlt}%. Permissible on side windows only if factory-tinted glass; aftermarket dark adhesive films are prohibited.`,
      penalty: 'Varies by state traffic police jurisdiction'
    });
  } else {
    approvals.push({
      category: 'Window Tint',
      status: 'COMPLIANT',
      description: 'Glass transparency meets OEM CMVR 70%+ visibility regulations.'
    });
  }

  // 2. Bullbar / Crash Guard Evaluation (MoRTH Circular 2017 / Sec 52 MV Act)
  if (bullbarInstalled) {
    issues.push({
      category: 'Crash Guard / Bullbar',
      rule: 'MoRTH Directive (W.P. No. 32379/2017) & Section 52 MV Act',
      severity: 'CRITICAL',
      status: 'NON-COMPLIANT',
      description: 'Front metal crash guards/bullbars are strictly banned on private passenger vehicles because they inhibit airbag sensor deployment and endanger pedestrians.',
      penalty: '₹5,000 fine under MV Act Sec 190(2) + Impound risk'
    });
  } else {
    approvals.push({
      category: 'Crash Guard',
      status: 'COMPLIANT',
      description: 'Stock or pedestrian-compliant OEM crumple zone maintained.'
    });
  }

  // 3. Exhaust & Decat Evaluation (CMVR Rule 120 / Sound limit 80dB)
  if (exhaustType === 'straight-pipe-decat') {
    issues.push({
      category: 'Exhaust & Emissions',
      rule: 'CMVR Rule 120 & Environment Protection Act (EPA)',
      severity: 'CRITICAL',
      status: 'NON-COMPLIANT',
      description: 'Catalytic converter delete (decat) and straight pipes violate BS6 emission standards and exceed the permissible 80 dB noise ceiling. Strictly Track / Off-Road Only.',
      penalty: '₹10,000 fine for PUC non-compliance + RC suspension'
    });
  } else if (exhaustType === 'valvetronic' || exhaustType === 'sport-catback') {
    cautions.push({
      category: 'Exhaust & Emissions',
      rule: 'CMVR Rule 120 (Noise Limit)',
      severity: 'WARNING',
      status: 'CAUTION',
      description: 'Valvetronic/Catback exhaust must maintain sound levels under 80 decibels in city modes. Keep electronic valves closed in residential & silent zones.',
      penalty: '₹1,000 - ₹5,000 fine if decibel limit breached'
    });
  } else {
    approvals.push({
      category: 'Exhaust & Emissions',
      status: 'COMPLIANT',
      description: 'Standard emission compliance maintained with full catalytic filtration.'
    });
  }

  // 4. Vehicle Color / Full Wrap (Section 52 Motor Vehicles Act)
  if (isColorChanged) {
    cautions.push({
      category: 'Body Color / Vinyl Wrap',
      rule: 'Section 52 of Motor Vehicles Act, 1988',
      severity: 'WARNING',
      status: 'RC_ENDORSEMENT_REQUIRED',
      description: 'Any change of base vehicle body color requires prior approval from the registering authority (RTO) and endorsement on your RC smart card (Form 22).',
      penalty: 'Vehicle registration suspension if RC color does not match on VAHAN database'
    });
  } else {
    approvals.push({
      category: 'Body Color',
      status: 'COMPLIANT',
      description: 'Original factory registered shade maintained.'
    });
  }

  // 5. Wheel & Tyre Upsizing Limits
  const wheelDelta = wheelSizeInch - stockWheelSizeInch;
  if (wheelDelta >= 3) {
    issues.push({
      category: 'Wheel Upsizing',
      rule: 'ARAI / CMVR Tyre & Rim Fitment Standards',
      severity: 'CRITICAL',
      status: 'NON-COMPLIANT',
      description: `Upsizing by +${wheelDelta} inches exceeds the safe +3% rolling circumference limit, compromises suspension geometry, increases speedometer error, and tyre protrudes past fenders.`,
      penalty: 'Fails fitness test during RC renewal'
    });
  } else if (wheelDelta >= 1) {
    cautions.push({
      category: 'Wheel Upsizing',
      rule: 'ARAI Fitment Recommendation',
      severity: 'INFO',
      status: 'CAUTION',
      description: `Wheel size increased by +${wheelDelta} inch. Ensure low-profile tyre offset prevents inner wheel-well rubbing at full steering lock.`,
      penalty: 'None if tyre remains within fender flaring'
    });
  } else {
    approvals.push({
      category: 'Wheel Upsizing',
      status: 'COMPLIANT',
      description: 'OEM wheel sizing compliant with ARAI approved fitment.'
    });
  }

  // 6. Lighting / Strobes / Neon (CMVR Rule 105)
  if (headlightType === 'strobes') {
    issues.push({
      category: 'Emergency Strobes / Flashers',
      rule: 'CMVR Rule 108 & Motor Vehicles (Amendment) Act',
      severity: 'CRITICAL',
      status: 'NON-COMPLIANT',
      description: 'Flashing strobe lights or unauthorized red/blue/amber beacons are restricted to official emergency services and are strictly illegal on private vehicles.',
      penalty: '₹5,000 fine + Seizure of lights'
    });
  } else if (underbodyNeon) {
    cautions.push({
      category: 'Underbody Neon Lighting',
      rule: 'CMVR Rule 105 (Road Safety & Glare Reduction)',
      severity: 'WARNING',
      status: 'TRACK_ONLY',
      description: 'Underbody neon illumination is not permitted for use on public roads / expressways as it causes visual distraction. Permissible at car meets, private tracks, and garages.',
      penalty: 'Challan under unauthorized lighting regulations if turned on while driving'
    });
  } else {
    approvals.push({
      category: 'Lighting System',
      status: 'COMPLIANT',
      description: 'White/warm road-legal beam pattern aligned to CMVR headlamp regulations.'
    });
  }

  // Overall Score & Badge Determination
  let overallStatus = 'COMPLIANT';
  let badgeColor = 'emerald';
  let summary = '100% Street Legal under Indian Motor Vehicles Act.';

  if (issues.length > 0) {
    overallStatus = 'NON-COMPLIANT';
    badgeColor = 'rose';
    summary = `Non-compliant for public roads: ${issues.length} critical violation(s) detected. Suitable for private tracks, off-road trails, or car shows only.`;
  } else if (cautions.length > 0) {
    overallStatus = 'CAUTION_REQUIRED';
    badgeColor = 'amber';
    summary = `Conditional Legal: ${cautions.length} item(s) require RTO RC endorsement or compliance care.`;
  }

  return {
    overallStatus,
    badgeColor,
    summary,
    issues,
    cautions,
    approvals,
    totalViolations: issues.length,
    totalCautions: cautions.length
  };
}
