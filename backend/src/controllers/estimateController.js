import { calculateBuildEstimate } from '../utils/pricingCalculator.js';
import { evaluateRtoCompliance } from '../utils/rtoChecker.js';
import { evaluateTerrainFitment } from '../utils/terrainAdvisor.js';

export function generatePdfSummary(req, res, next) {
  try {
    const {
      carId = 'thar-4x4',
      carName = 'Mahindra Thar 4x4',
      buildName = 'Custom Project',
      configuration = {},
      customerName = 'Guest Enthusiast',
      customerPhone = ''
    } = req.body;

    const priceBreakdown = calculateBuildEstimate(configuration);
    const rtoAssessment = evaluateRtoCompliance({
      windowTintVlt: configuration.windowTintVlt || 70,
      bullbarInstalled: !!configuration.bullbar,
      exhaustType: configuration.exhaust || 'stock',
      paintFinish: configuration.paintType || 'metallic',
      isColorChanged: !!configuration.isColorChanged,
      wheelSizeInch: configuration.wheelSizeInch || 17,
      stockWheelSizeInch: 17,
      suspensionType: configuration.suspension || 'stock',
      headlightType: configuration.headlights || 'bi-led',
      underbodyNeon: !!configuration.underbodyNeon
    });

    const terrainAssessment = evaluateTerrainFitment(
      carId,
      configuration.suspension || 'stock',
      configuration.wheelSizeInch || 17,
      17
    );

    const invoiceNumber = `IND-MOD-${Date.now().toString().slice(-6)}`;
    const issueDate = new Date().toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const printableSummary = {
      invoiceMeta: {
        invoiceNumber,
        issueDate,
        currency: 'INR (₹)',
        gstin: '29ABCDE1234F1Z5 (Karnataka Motor Tuning Hub)',
        sacCode: '998714 (Maintenance & Customization of Motor Vehicles)'
      },
      customer: {
        name: customerName,
        phone: customerPhone || 'Not Provided',
        vehicleModel: carName
      },
      project: {
        buildName,
        carId,
        configuration
      },
      financialSummary: {
        itemizedParts: priceBreakdown.parts,
        partsSubtotal: `₹${priceBreakdown.subtotalInr.toLocaleString('en-IN')}`,
        laborAndInstallation: `₹${priceBreakdown.laborInr.toLocaleString('en-IN')}`,
        gst18Percent: `₹${priceBreakdown.gstInr.toLocaleString('en-IN')}`,
        netPayable: `₹${priceBreakdown.grandTotalInr.toLocaleString('en-IN')}`,
        rawGrandTotal: priceBreakdown.grandTotalInr,
        emiOptions: {
          '12_Months': `₹${priceBreakdown.emiProjections.months12.toLocaleString('en-IN')} / mo`,
          '24_Months': `₹${priceBreakdown.emiProjections.months24.toLocaleString('en-IN')} / mo`,
          '36_Months': `₹${priceBreakdown.emiProjections.months36.toLocaleString('en-IN')} / mo`,
          '48_Months': `₹${priceBreakdown.emiProjections.months48.toLocaleString('en-IN')} / mo`
        }
      },
      regulatoryAndEngineering: {
        rtoComplianceStatus: rtoAssessment.overallStatus,
        rtoBadgeColor: rtoAssessment.badgeColor,
        rtoSummary: rtoAssessment.summary,
        criticalViolations: rtoAssessment.issues,
        cautions: rtoAssessment.cautions,
        groundClearance: {
          baseClearance: `${terrainAssessment.baseClearanceMm} mm`,
          effectiveClearance: `${terrainAssessment.effectiveClearanceMm} mm`,
          scrapeRisk: terrainAssessment.scrapeRisk,
          marginOverSpeedBreaker: `${terrainAssessment.cityHumpClearanceMarginMm} mm over 150mm standard hump`,
          advisory: terrainAssessment.warningMessage
        }
      },
      terms: [
        'All performance and structural modifications are subject to regional RTO guidelines.',
        'Warranty on paint finishes and protective coatings is valid for 36 months.',
        'Fitment of electronic valvetronic exhaust systems is strictly meant for closed-course / off-road tracks.'
      ]
    };

    return res.status(200).json({
      success: true,
      summary: printableSummary
    });
  } catch (err) {
    next(err);
  }
}
