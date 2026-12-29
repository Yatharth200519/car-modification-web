import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCustomizer } from '../../contexts/CustomizerContext.jsx';
import { IndianRupee, Calculator, Download, Share2, X, Printer, Check } from 'lucide-react';

export function EmiCalculatorModal() {
  const { t } = useTranslation();
  const { config, currentCarId, isEmiModalOpen, setIsEmiModalOpen } = useCustomizer();

  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [tenureMonths, setTenureMonths] = useState(24);
  const [annualRate, setAnnualRate] = useState(9.5);
  const [copied, setCopied] = useState(false);

  if (!isEmiModalOpen) return null;

  // Calculate itemized BOM
  const parts = [];
  let subtotal = 0;

  // Paint
  if (config.paintFinish === 'metallic') {
    parts.push({ item: 'High-Gloss Metallic Clearcoat Finish', cat: 'Paint', inr: 25000 });
    subtotal += 25000;
  } else if (config.paintFinish === 'matte') {
    parts.push({ item: 'Full Satin Matte Stealth Wrap', cat: 'Paint', inr: 45000 });
    subtotal += 45000;
  } else if (config.paintFinish === 'satin') {
    parts.push({ item: 'Liquid Satin PPF Protective Wrap', cat: 'Paint', inr: 65000 });
    subtotal += 65000;
  }
  if (config.dualToneRoof) {
    parts.push({ item: 'Dual-Tone Contrast Roof Treatment', cat: 'Paint', inr: 14000 });
    subtotal += 14000;
  }

  // Wheels
  if (config.wheelStyle === 'vossen') {
    parts.push({ item: '18" Vossen-Style Directional Forged Alloys', cat: 'Wheels', inr: 58000 });
    subtotal += 58000;
  } else if (config.wheelStyle === 'beadlock') {
    parts.push({ item: '17" Beadlock Off-Road Heavy-Duty Alloys', cat: 'Wheels', inr: 72000 });
    subtotal += 72000;
  } else if (config.wheelStyle === 'turbine') {
    parts.push({ item: '19" Aerodynamic Turbine Multi-Spoke Alloys', cat: 'Wheels', inr: 85000 });
    subtotal += 85000;
  }

  // Calipers
  if (config.caliperColor !== 'stock') {
    parts.push({ item: 'High-Temp Brake Caliper Powdercoat', cat: 'Brakes', inr: 4500 });
    subtotal += 4500;
  }

  // Suspension
  if (config.suspension === 'lowering-springs') {
    parts.push({ item: 'Eibach Pro-Kit Lowering Springs (-35mm)', cat: 'Suspension', inr: 32000 });
    subtotal += 32000;
  } else if (config.suspension === 'track-coilovers') {
    parts.push({ item: 'Bilstein B14 Adjustable Track Coilovers (-50mm)', cat: 'Suspension', inr: 95000 });
    subtotal += 95000;
  } else if (config.suspension === 'offroad-lift') {
    parts.push({ item: 'Ironman 4x4 2-Inch Heavy-Duty Lift Kit (+50mm)', cat: 'Suspension', inr: 78000 });
    subtotal += 78000;
  } else if (config.suspension === 'air-suspension') {
    parts.push({ item: '4-Corner Air Ride Suspension with Digital Remote', cat: 'Suspension', inr: 165000 });
    subtotal += 165000;
  }

  // Lights
  if (config.headlights === 'bi-led') {
    parts.push({ item: 'Osram Twin Projector Bi-LED Laser Matrix Headlamps', cat: 'Lighting', inr: 24000 });
    subtotal += 24000;
  }
  if (config.smokedTaillights) {
    parts.push({ item: 'Smoked LED Tail Lamps with Sequential Indicators', cat: 'Lighting', inr: 12500 });
    subtotal += 12500;
  }
  if (config.underbodyNeon) {
    parts.push({ item: 'App-Controlled 360° Underbody Multi-Zone RGB Neon Kit', cat: 'Lighting', inr: 8500 });
    subtotal += 8500;
  }

  // Interior
  if (config.upholstery === 'tanNappa') {
    parts.push({ item: 'Saddle Tan Nappa Leatherette with Diamond Quilt', cat: 'Interior', inr: 38000 });
    subtotal += 38000;
  } else if (config.upholstery === 'alcantaraSport') {
    parts.push({ item: 'Italian Alcantara Suede with Crimson Stitching', cat: 'Interior', inr: 58000 });
    subtotal += 58000;
  } else if (config.upholstery === 'ivoryExecutive') {
    parts.push({ item: 'Ivory Executive Perforated Leather with Cooling Prep', cat: 'Interior', inr: 46000 });
    subtotal += 46000;
  }
  if (config.ambientLighting) {
    parts.push({ item: '64-Color Embedded Dynamic Fiber-Optic Ambient Lighting', cat: 'Interior', inr: 16000 });
    subtotal += 16000;
  }

  // Exhaust
  if (config.exhaust === 'sport-catback') {
    parts.push({ item: 'Stainless Steel Cat-Back Exhaust with Dual Carbon Tips', cat: 'Exhaust', inr: 38000 });
    subtotal += 38000;
  } else if (config.exhaust === 'valvetronic') {
    parts.push({ item: 'Wireless Valvetronic Dual-Mode Exhaust (Quiet / Beast Modes)', cat: 'Exhaust', inr: 68000 });
    subtotal += 68000;
  } else if (config.exhaust === 'straight-pipe-decat') {
    parts.push({ item: 'Race-Spec Straight Pipe Decat (Track & Dyno Only)', cat: 'Exhaust', inr: 28000 });
    subtotal += 28000;
  }

  // Accessories
  if (config.bullbar) {
    parts.push({ item: 'Heavy-Duty Winch Bumper (Off-Road Expedition)', cat: 'Aero', inr: 34000 });
    subtotal += 34000;
  }
  if (config.spoiler) {
    parts.push({ item: 'Carbon-Fiber Aerodynamic Rear Spoiler', cat: 'Aero', inr: 12000 });
    subtotal += 12000;
  }
  if (config.roofRack) {
    parts.push({ item: 'Aluminium Expedition Heavy-Duty Roof Basket', cat: 'Aero', inr: 18500 });
    subtotal += 18500;
  }

  const labor = subtotal > 0 ? Math.round(Math.max(3500, subtotal * 0.08)) : 0;
  const gst = Math.round((subtotal + labor) * 0.18);
  const grandTotal = subtotal + labor + gst;

  // EMI Math: P * r * (1+r)^n / ((1+r)^n - 1)
  const downPaymentAmount = Math.round((grandTotal * downPaymentPercent) / 100);
  const loanPrincipal = grandTotal - downPaymentAmount;

  const monthlyRate = annualRate / (12 * 100);
  const emi =
    loanPrincipal > 0
      ? Math.round(
          (loanPrincipal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
            (Math.pow(1 + monthlyRate, tenureMonths) - 1)
        )
      : 0;

  const handlePrint = () => {
    window.print();
  };

  const handleCopySpec = () => {
    const text = `=== 3D INDIAN CAR MODIFICATION SPEC SHEET ===
Car Model: ${currentCarId.toUpperCase()}
Total Project Cost: ₹${grandTotal.toLocaleString('en-IN')}
Down Payment: ₹${downPaymentAmount.toLocaleString('en-IN')} (${downPaymentPercent}%)
Monthly EMI: ₹${emi.toLocaleString('en-IN')}/mo (${tenureMonths} Months @ ${annualRate}%)

MODIFICATIONS:
${parts.map(p => `• [${p.cat}] ${p.item} - ₹${p.inr.toLocaleString('en-IN')}`).join('\n')}
• Installation & Labor: ₹${labor.toLocaleString('en-IN')}
• 18% GST: ₹${gst.toLocaleString('en-IN')}

Generated via Garage 3D India Studio`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-3xl max-h-[92vh] glass-card rounded-3xl border border-white/10 shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <div className="p-2.5 rounded-xl bg-tuner-neon/20 text-tuner-neon">
              <IndianRupee className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">
                Live INR (₹) Bill of Materials & EMI Planner
              </h3>
              <p className="text-xs text-slate-400">
                Itemized parts, 18% GST, installation labor & monthly financing
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsEmiModalOpen(false)}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Itemized Parts Table */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Selected Modification Components ({parts.length})
            </h4>
            <div className="rounded-2xl border border-white/5 bg-carbon-900/60 overflow-hidden">
              <div className="divide-y divide-white/5">
                {parts.map((p, idx) => (
                  <div key={idx} className="p-3 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-semibold text-slate-200">{p.item}</span>
                      <span className="ml-2 text-[10px] text-tuner-neon/80 bg-tuner-neon/10 px-2 py-0.5 rounded-full">
                        {p.cat}
                      </span>
                    </div>
                    <span className="font-mono font-semibold text-slate-300">
                      ₹{p.inr.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
                {parts.length === 0 && (
                  <div className="p-4 text-center text-xs text-slate-500">
                    Stock vehicle configuration selected (Zero aftermarket parts)
                  </div>
                )}
              </div>

              {/* Subtotal, Labor, GST */}
              <div className="p-4 bg-carbon-950/60 border-t border-white/10 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Parts Subtotal:</span>
                  <span className="font-mono">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Installation & Dyno Labor (with Warranty):</span>
                  <span className="font-mono">₹{labor.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Automotive Aftermarket GST (18%):</span>
                  <span className="font-mono">₹{gst.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-white/10">
                  <span className="text-tuner-neon">Grand Total (Net Payable):</span>
                  <span className="font-mono text-base text-tuner-neon">
                    ₹{grandTotal.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* EMI Financing Calculator */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-carbon-900/90 to-carbon-950/90 border border-white/10 space-y-4">
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <Calculator className="w-4 h-4 text-tuner-neon" />
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                Monthly EMI Financing Simulator
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              {/* Down Payment */}
              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="text-slate-400">Down Payment</span>
                  <span className="font-mono font-bold text-white">
                    {downPaymentPercent}% (₹{downPaymentAmount.toLocaleString('en-IN')})
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={60}
                  step={5}
                  value={downPaymentPercent}
                  onChange={(e) => setDownPaymentPercent(parseInt(e.target.value, 10))}
                  className="w-full accent-tuner-neon cursor-pointer h-1.5 bg-carbon-800 rounded-lg"
                />
              </div>

              {/* Tenure */}
              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="text-slate-400">Tenure</span>
                  <span className="font-mono font-bold text-white">{tenureMonths} Months</span>
                </div>
                <input
                  type="range"
                  min={12}
                  max={60}
                  step={6}
                  value={tenureMonths}
                  onChange={(e) => setTenureMonths(parseInt(e.target.value, 10))}
                  className="w-full accent-tuner-neon cursor-pointer h-1.5 bg-carbon-800 rounded-lg"
                />
              </div>

              {/* Interest Rate */}
              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="text-slate-400">Interest Rate</span>
                  <span className="font-mono font-bold text-white">{annualRate}% p.a.</span>
                </div>
                <input
                  type="range"
                  min={8.0}
                  max={14.0}
                  step={0.25}
                  value={annualRate}
                  onChange={(e) => setAnnualRate(parseFloat(e.target.value, 10))}
                  className="w-full accent-tuner-neon cursor-pointer h-1.5 bg-carbon-800 rounded-lg"
                />
              </div>
            </div>

            {/* Calculated Monthly EMI Card */}
            <div className="p-4 rounded-xl bg-tuner-neon/10 border border-tuner-neon/30 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider">
                  Estimated Monthly EMI
                </div>
                <div className="text-[10px] text-slate-400">
                  Loan Amount: ₹{loanPrincipal.toLocaleString('en-IN')} over {tenureMonths} months
                </div>
              </div>
              <div className="text-xl sm:text-2xl font-extrabold font-mono text-tuner-neon">
                ₹{emi.toLocaleString('en-IN')} <span className="text-xs font-sans text-slate-300">/ mo</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-white/10 flex items-center justify-between">
          <div className="flex space-x-2 rtl:space-x-reverse">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 rtl:space-x-reverse px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-300 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Invoice</span>
            </button>
            <button
              onClick={handleCopySpec}
              className="flex items-center space-x-1.5 rtl:space-x-reverse px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-300 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied to Clipboard!' : 'Share Spec Sheet'}</span>
            </button>
          </div>

          <button
            onClick={() => setIsEmiModalOpen(false)}
            className="px-5 py-2 rounded-xl bg-tuner-neon text-carbon-950 font-bold text-xs hover:shadow-[0_0_15px_rgba(0,240,255,0.4)] transition-all"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
