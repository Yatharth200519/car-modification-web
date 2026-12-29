import React from 'react';
import { useTranslation } from 'react-i18next';
import { useCustomizer } from '../../contexts/CustomizerContext.jsx';
import { ShieldCheck, ShieldAlert, AlertTriangle, X, CheckCircle, ExternalLink, FileText } from 'lucide-react';

export function RtoModal() {
  const { t } = useTranslation();
  const { config, isRtoModalOpen, setIsRtoModalOpen } = useCustomizer();

  if (!isRtoModalOpen) return null;

  // Local client-side evaluation matching backend Motor Vehicles Act engine
  const violations = [];
  const cautions = [];
  const compliant = [];

  // 1. Tint
  if (config.windowTintVlt < 50) {
    violations.push({
      item: 'Dark Window Tint Film',
      rule: 'Supreme Court Mandate & CMVR Rule 100(2)',
      desc: `Selected VLT is ${config.windowTintVlt}%. Banned on public roads. Film must be peeled off. Minimum 70% front/rear, 50% sides.`,
      penalty: '₹1,000 - ₹2,000 fine under MV Act Sec 177'
    });
  } else if (config.windowTintVlt < 70) {
    cautions.push({
      item: 'Side Glass Tint (50%-70% VLT)',
      rule: 'CMVR Rule 100(2)',
      desc: 'Only permissible if factory-fitted glass tint; aftermarket film adhesives are barred.'
    });
  } else {
    compliant.push({ item: 'Window Transparency', desc: 'Meets 70%+ legal light transmission standards.' });
  }

  // 2. Bullbar
  if (config.bullbar) {
    violations.push({
      item: 'Heavy Crash Guard / Bullbar',
      rule: 'MoRTH Directive (W.P. No. 32379/2017) & Sec 52 MV Act',
      desc: 'Front metal crash guards are banned because they impede airbag sensors and compromise pedestrian safety.',
      penalty: '₹5,000 fine under Sec 190(2) + Impound risk'
    });
  } else {
    compliant.push({ item: 'Front Bumper Safety', desc: 'Stock crumple zone and pedestrian safety preserved.' });
  }

  // 3. Exhaust
  if (config.exhaust === 'straight-pipe-decat') {
    violations.push({
      item: 'Straight-Pipe Decat Exhaust',
      rule: 'CMVR Rule 120 & Environment Protection Act',
      desc: 'Removal of catalytic converter violates BS6 emissions and exceeds 80dB noise limit. Track use only.',
      penalty: '₹10,000 fine for PUC violation + RC suspension'
    });
  } else if (config.exhaust === 'valvetronic') {
    cautions.push({
      item: 'Valvetronic Exhaust System',
      rule: 'Noise Pollution Norms',
      desc: 'Keep electronic valves closed in city and residential areas to stay below 80 decibels.'
    });
  } else {
    compliant.push({ item: 'Exhaust & Emission', desc: 'BS6 emission levels and sound ceilings satisfied.' });
  }

  // 4. Color Change
  if (config.isColorChanged) {
    cautions.push({
      item: 'Custom Body Color / Full Wrap',
      rule: 'Section 52 of Motor Vehicles Act, 1988',
      desc: 'Base color alteration requires Form 22 inspection and color update on your vehicle RC smart card.'
    });
  } else {
    compliant.push({ item: 'Body Color Verification', desc: 'Matches factory registration color.' });
  }

  // 5. Wheel Size
  if (config.wheelSizeInch >= 20) {
    violations.push({
      item: 'Extreme Wheel Upsizing (20"+)',
      rule: 'ARAI / CMVR Tyre Standards',
      desc: 'Over +3% rolling diameter variance creates speedometer inaccuracies and suspension stress.',
      penalty: 'Vehicle fails annual RC fitness inspection'
    });
  } else if (config.wheelSizeInch > 17) {
    cautions.push({
      item: 'Wheel Upsizing (18"-19")',
      rule: 'ARAI Recommendation',
      desc: 'Check tyre offset to avoid wheel-arch rubbing at full steering lock.'
    });
  } else {
    compliant.push({ item: 'Wheel Geometry', desc: 'OEM size complies with manufacturer specifications.' });
  }

  // Overall status
  const isIllegal = violations.length > 0;
  const isCaution = !isIllegal && cautions.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-2xl max-h-[90vh] glass-card rounded-3xl border border-white/10 shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <div className={`p-2.5 rounded-xl ${
              isIllegal ? 'bg-rose-500/20 text-rose-400' : isCaution ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'
            }`}>
              {isIllegal ? <ShieldAlert className="w-6 h-6" /> : isCaution ? <AlertTriangle className="w-6 h-6" /> : <ShieldCheck className="w-6 h-6" />}
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">
                Indian RTO & Motor Vehicles Act Compliance
              </h3>
              <p className="text-xs text-slate-400">
                Section 52 evaluation & Central Motor Vehicles Rules (CMVR)
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsRtoModalOpen(false)}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Badge Banner */}
          <div className={`p-4 rounded-2xl border flex items-center justify-between ${
            isIllegal
              ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              : isCaution
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
          }`}>
            <div>
              <div className="text-sm font-extrabold tracking-wide uppercase">
                {isIllegal
                  ? 'NON-COMPLIANT FOR PUBLIC ROADS'
                  : isCaution
                  ? 'CONDITIONAL / RC ENDORSEMENT NEEDED'
                  : '100% STREET LEGAL UNDER MV ACT'}
              </div>
              <div className="text-xs mt-0.5 opacity-90">
                {isIllegal
                  ? `${violations.length} illegal modification(s) detected. Strictly suitable for private tracks & off-road events only.`
                  : isCaution
                  ? 'Mods are road-safe but require formal RTO RC book endorsement.'
                  : 'Your build fully complies with Indian road safety regulations.'}
              </div>
            </div>
          </div>

          {/* Critical Violations */}
          {violations.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider mb-2 flex items-center space-x-1.5 rtl:space-x-reverse">
                <ShieldAlert className="w-4 h-4" />
                <span>Critical Legal Violations ({violations.length})</span>
              </h4>
              <div className="space-y-2">
                {violations.map((v, i) => (
                  <div key={i} className="p-3 rounded-xl bg-rose-500/5 border border-rose-500/20 text-xs">
                    <div className="flex items-center justify-between font-bold text-rose-300">
                      <span>{v.item}</span>
                      <span className="text-[10px] bg-rose-500/20 px-2 py-0.5 rounded-full">{v.rule}</span>
                    </div>
                    <p className="text-slate-300 mt-1 text-[11px]">{v.desc}</p>
                    <div className="mt-1.5 text-[10px] text-rose-400 font-semibold font-mono">
                      Penalty: {v.penalty}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Caution Items */}
          {cautions.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2 flex items-center space-x-1.5 rtl:space-x-reverse">
                <AlertTriangle className="w-4 h-4" />
                <span>Requires Caution or RC Endorsement ({cautions.length})</span>
              </h4>
              <div className="space-y-2">
                {cautions.map((c, i) => (
                  <div key={i} className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 text-xs">
                    <div className="flex items-center justify-between font-bold text-amber-300">
                      <span>{c.item}</span>
                      <span className="text-[10px] bg-amber-500/20 px-2 py-0.5 rounded-full">{c.rule}</span>
                    </div>
                    <p className="text-slate-300 mt-1 text-[11px]">{c.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Compliant Aspects */}
          <div>
            <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2 flex items-center space-x-1.5 rtl:space-x-reverse">
              <CheckCircle className="w-4 h-4" />
              <span>Compliant Systems ({compliant.length})</span>
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {compliant.map((comp, i) => (
                <div key={i} className="p-2.5 rounded-xl bg-carbon-900/60 border border-white/5 text-xs">
                  <div className="font-semibold text-slate-200">{comp.item}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{comp.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* RTO Endorsement Procedure Step-by-Step */}
          <div className="p-4 rounded-2xl bg-carbon-900/60 border border-white/10 text-xs space-y-2">
            <div className="flex items-center space-x-2 rtl:space-x-reverse font-bold text-slate-200">
              <FileText className="w-4 h-4 text-tuner-neon" />
              <span>How to Endorse Modifications on your Indian RC:</span>
            </div>
            <ol className="list-decimal list-inside space-y-1 text-slate-400 text-[11px] pl-1">
              <li>Obtain an invoice and ARAI certification certificate from your authorized tuning installer.</li>
              <li>Submit Form 22 and vehicle chassis inspection request at your local RTO or online via Parivahan Sewa portal.</li>
              <li>Present vehicle for physical inspection at the RTO test track.</li>
              <li>Receive updated RC Smart Card with endorsed wrap shade, dual-tone roof, and certified suspension.</li>
            </ol>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/10 flex justify-end">
          <button
            onClick={() => setIsRtoModalOpen(false)}
            className="px-5 py-2.5 rounded-xl bg-tuner-neon text-carbon-950 font-bold text-xs hover:shadow-[0_0_15px_rgba(0,240,255,0.4)] transition-all"
          >
            Acknowledge & Close
          </button>
        </div>
      </div>
    </div>
  );
}
