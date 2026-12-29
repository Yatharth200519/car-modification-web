/**
 * Indian Automotive Aftermarket Pricing, GST & EMI Calculator
 */

export const PART_PRICING_CATALOG = {
  paint: {
    metallic: { name: 'High-Gloss Metallic Clearcoat Finish', priceInr: 25000 },
    matte: { name: 'Full Satin Matte Stealth Wrap', priceInr: 45000 },
    satin: { name: 'Liquid Satin Vinyl Protective Film (PPF)', priceInr: 65000 },
    dualTone: { name: 'Contrast Gloss Black / White Roof Treatment', priceInr: 14000 }
  },
  wheels: {
    stock: { name: 'OEM Factory Alloy Wheels', priceInr: 0 },
    vossen: { name: '18" Vossen-Style Directional Forged Alloys (Set of 4)', priceInr: 58000 },
    beadlock: { name: '17" Heavy-Duty Beadlock Off-Road Wheels + AT Tyres', priceInr: 72000 },
    turbine: { name: '19" Aerodynamic Turbine Multi-Spoke Alloys', priceInr: 85000 }
  },
  calipers: {
    stock: { name: 'Stock Brake Calipers', priceInr: 0 },
    red: { name: 'Brembo Racing Red High-Temp Powdercoat', priceInr: 4500 },
    yellow: { name: 'Acid Yellow Performance Caliper Enamel', priceInr: 4500 },
    neon: { name: 'Hyper Neon Green Caliper Enamel', priceInr: 4500 }
  },
  suspension: {
    stock: { name: 'OEM Factory Suspension Setup', priceInr: 0 },
    'lowering-springs': { name: 'Eibach Pro-Kit Progressive Lowering Springs (-35mm)', priceInr: 32000 },
    'track-coilovers': { name: 'Bilstein B14 Adjustable Track Coilovers (-50mm)', priceInr: 95000 },
    'offroad-lift': { name: 'Ironman 4x4 Heavy-Duty 2-Inch Gas Lift Kit (+50mm)', priceInr: 78000 },
    'air-suspension': { name: 'Dual-Compressor 4-Corner Air Ride Suspension with Digital Remote', priceInr: 165000 }
  },
  lights: {
    halogen: { name: 'Standard Halogen Reflector Lamps', priceInr: 0 },
    'bi-led': { name: 'Osram Twin Projector Bi-LED Laser Headlamps with Matrix DRLs', priceInr: 24000 },
    'smoked-taillights': { name: 'Full Smoked LED Sequential Indicator Tail Lamps', priceInr: 12500 },
    underbodyNeon: { name: 'App-Controlled 360° Underbody Multi-Zone RGB Neon Kit', priceInr: 8500 }
  },
  interior: {
    upholstery: {
      stock: { name: 'Factory Fabric Seats', priceInr: 0 },
      tanNappa: { name: 'Dual-Tone Saddle Tan Nappa Leatherette with Diamond Quilt', priceInr: 38000 },
      alcantaraSport: { name: 'Italian Alcantara Suede & Perforated Leather with Crimson Stitching', priceInr: 58000 },
      ivoryExecutive: { name: 'Signature Ivory Executive Perforated Leather with Cooling Prep', priceInr: 46000 }
    },
    ambientLed: {
      none: { name: 'Standard Cabin Illumination', priceInr: 0 },
      rgbMatrix: { name: '64-Color Mercedes-Style Embedded Dynamic Fiber-Optic Ambient Lighting', priceInr: 16000 }
    },
    audio: {
      stock: { name: 'OEM 4-Speaker Audio', priceInr: 0 },
      harmanStage: { name: 'JBL / Harman 8-Speaker Stage 2 System with Underseat Subwoofer & DSP', priceInr: 42000 }
    }
  },
  exhaust: {
    stock: { name: 'OEM BS6 Compliant Exhaust System', priceInr: 0 },
    'sport-catback': { name: 'Stainless Steel Cat-Back Exhaust with Dual Carbon Tips', priceInr: 38000 },
    valvetronic: { name: 'Wireless Valvetronic Dual-Mode Exhaust (Quiet / Beast Modes)', priceInr: 68000 },
    'straight-pipe-decat': { name: 'Race-Spec Straight Pipe Decat (Track & Dyno Only)', priceInr: 28000 }
  },
  accessories: {
    bullbar: { name: 'Front Reinforced Heavy-Duty Winch Bumper (Off-Road Expedition)', priceInr: 34000 },
    spoiler: { name: 'Carbon-Fiber Aerodynamic Rear Boot-Lip / Roof Spoiler', priceInr: 12000 },
    roofRack: { name: 'Aluminium Expedition Heavy-Duty Roof Basket with Jerry-Can Mounts', priceInr: 18500 }
  }
};

export function calculateBuildEstimate(config = {}) {
  const partsSelected = [];
  let subtotalInr = 0;

  // Paint
  if (config.paintType && PART_PRICING_CATALOG.paint[config.paintType]) {
    const item = PART_PRICING_CATALOG.paint[config.paintType];
    partsSelected.push({ category: 'Exterior Paint', ...item });
    subtotalInr += item.priceInr;
  }
  if (config.dualToneRoof) {
    const item = PART_PRICING_CATALOG.paint.dualTone;
    partsSelected.push({ category: 'Roof Accent', ...item });
    subtotalInr += item.priceInr;
  }

  // Wheels
  if (config.wheelStyle && PART_PRICING_CATALOG.wheels[config.wheelStyle]) {
    const item = PART_PRICING_CATALOG.wheels[config.wheelStyle];
    if (item.priceInr > 0) {
      partsSelected.push({ category: 'Alloy Wheels & Tyres', ...item });
      subtotalInr += item.priceInr;
    }
  }

  // Calipers
  if (config.caliperColor && PART_PRICING_CATALOG.calipers[config.caliperColor]) {
    const item = PART_PRICING_CATALOG.calipers[config.caliperColor];
    if (item.priceInr > 0) {
      partsSelected.push({ category: 'Brake Calipers', ...item });
      subtotalInr += item.priceInr;
    }
  }

  // Suspension
  if (config.suspension && PART_PRICING_CATALOG.suspension[config.suspension]) {
    const item = PART_PRICING_CATALOG.suspension[config.suspension];
    if (item.priceInr > 0) {
      partsSelected.push({ category: 'Suspension Setup', ...item });
      subtotalInr += item.priceInr;
    }
  }

  // Lights
  if (config.headlights && PART_PRICING_CATALOG.lights[config.headlights]) {
    const item = PART_PRICING_CATALOG.lights[config.headlights];
    if (item.priceInr > 0) {
      partsSelected.push({ category: 'Headlamps', ...item });
      subtotalInr += item.priceInr;
    }
  }
  if (config.smokedTaillights) {
    const item = PART_PRICING_CATALOG.lights['smoked-taillights'];
    partsSelected.push({ category: 'Taillights', ...item });
    subtotalInr += item.priceInr;
  }
  if (config.underbodyNeon) {
    const item = PART_PRICING_CATALOG.lights.underbodyNeon;
    partsSelected.push({ category: 'Underbody Lighting', ...item });
    subtotalInr += item.priceInr;
  }

  // Interior
  if (config.upholstery && PART_PRICING_CATALOG.interior.upholstery[config.upholstery]) {
    const item = PART_PRICING_CATALOG.interior.upholstery[config.upholstery];
    if (item.priceInr > 0) {
      partsSelected.push({ category: 'Interior Upholstery', ...item });
      subtotalInr += item.priceInr;
    }
  }
  if (config.ambientLighting) {
    const item = PART_PRICING_CATALOG.interior.ambientLed.rgbMatrix;
    partsSelected.push({ category: 'Ambient Lighting', ...item });
    subtotalInr += item.priceInr;
  }

  // Exhaust
  if (config.exhaust && PART_PRICING_CATALOG.exhaust[config.exhaust]) {
    const item = PART_PRICING_CATALOG.exhaust[config.exhaust];
    if (item.priceInr > 0) {
      partsSelected.push({ category: 'Performance Exhaust', ...item });
      subtotalInr += item.priceInr;
    }
  }

  // Accessories
  if (config.bullbar) {
    const item = PART_PRICING_CATALOG.accessories.bullbar;
    partsSelected.push({ category: 'Front Bumper / Bullbar', ...item });
    subtotalInr += item.priceInr;
  }
  if (config.spoiler) {
    const item = PART_PRICING_CATALOG.accessories.spoiler;
    partsSelected.push({ category: 'Aerodynamics', ...item });
    subtotalInr += item.priceInr;
  }
  if (config.roofRack) {
    const item = PART_PRICING_CATALOG.accessories.roofRack;
    partsSelected.push({ category: 'Expedition Gear', ...item });
    subtotalInr += item.priceInr;
  }

  // Labor charges (approx 8% of modification parts with min ₹3,500)
  const laborInr = subtotalInr > 0 ? Math.round(Math.max(3500, subtotalInr * 0.08)) : 0;

  // Indian GST (Goods & Services Tax) standard 18% on aftermarket parts + service
  const taxableAmount = subtotalInr + laborInr;
  const gstInr = Math.round(taxableAmount * 0.18);
  const grandTotalInr = taxableAmount + gstInr;

  // Calculate EMI Projections (tenure in months, rate in % p.a.)
  const calculateEmi = (principal, annualRate = 9.5, months = 24) => {
    if (principal <= 0) return 0;
    const monthlyRate = annualRate / (12 * 100);
    const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
    return Math.round(emi);
  };

  const emiProjections = {
    months12: calculateEmi(grandTotalInr, 9.5, 12),
    months24: calculateEmi(grandTotalInr, 9.5, 24),
    months36: calculateEmi(grandTotalInr, 9.5, 36),
    months48: calculateEmi(grandTotalInr, 9.5, 48)
  };

  return {
    partsCount: partsSelected.length,
    parts: partsSelected,
    subtotalInr,
    laborInr,
    gstInr,
    grandTotalInr,
    emiProjections
  };
}
