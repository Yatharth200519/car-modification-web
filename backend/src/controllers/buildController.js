import { db } from '../models/db.js';
import { evaluateRtoCompliance } from '../utils/rtoChecker.js';
import { evaluateTerrainFitment } from '../utils/terrainAdvisor.js';
import { calculateBuildEstimate } from '../utils/pricingCalculator.js';

function generateShareCode(carId) {
  const prefixMap = {
    'thar-4x4': 'THAR',
    'tata-nexon': 'NXON',
    'swift-sport': 'SWFT',
    'verna-turbo': 'VRNA'
  };
  const prefix = prefixMap[carId] || 'MOD';
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${prefix}-${code}`;
}

export async function saveBuild(req, res, next) {
  try {
    const {
      name,
      carId,
      carName,
      configuration = {},
      notes = ''
    } = req.body;

    const shareCode = generateShareCode(carId);

    // Compute server-verified compliance, terrain, and pricing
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

    const priceEstimate = calculateBuildEstimate(configuration);

    const newBuild = {
      id: `bld_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      userId: req.user.id,
      userName: req.user.name,
      shareCode,
      name: name ? name.trim().slice(0, 80) : `${carName || 'Custom'} Project`,
      carId,
      carName: carName || 'Indian Custom',
      configuration,
      notes: notes ? notes.trim().slice(0, 500) : '',
      rtoAssessment,
      terrainAssessment,
      priceEstimate,
      createdAt: new Date().toISOString()
    };

    await db.insert('builds', newBuild);

    return res.status(201).json({
      success: true,
      message: `Build saved successfully to your cloud garage! Share code: ${shareCode}`,
      build: newBuild
    });
  } catch (err) {
    next(err);
  }
}

export async function getMyGarage(req, res, next) {
  try {
    const builds = await db.find('builds', b => b.userId === req.user.id);
    // Sort newest first
    builds.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return res.status(200).json({
      success: true,
      count: builds.length,
      builds
    });
  } catch (err) {
    next(err);
  }
}

export async function getBuildByShareCode(req, res, next) {
  try {
    const { shareCode } = req.params;
    const cleanCode = shareCode.trim().toUpperCase();
    const build = await db.findOne('builds', b => b.shareCode === cleanCode);

    if (!build) {
      return res.status(404).json({
        success: false,
        message: `No garage build found matching share code '${cleanCode}'.`
      });
    }

    return res.status(200).json({
      success: true,
      build
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteBuild(req, res, next) {
  try {
    const { id } = req.params;
    const existing = await db.findOne('builds', b => b.id === id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Build not found.'
      });
    }

    if (existing.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized. You can only delete your own saved builds.'
      });
    }

    await db.delete('builds', b => b.id === id);

    return res.status(200).json({
      success: true,
      message: 'Build removed from your garage.'
    });
  } catch (err) {
    next(err);
  }
}
