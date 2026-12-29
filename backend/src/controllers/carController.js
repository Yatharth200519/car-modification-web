import { db } from '../models/db.js';
import { PART_PRICING_CATALOG } from '../utils/pricingCalculator.js';

export async function getAllCars(req, res, next) {
  try {
    const cars = await db.read('cars');
    return res.status(200).json({
      success: true,
      count: cars.length,
      cars,
      modPricingCatalog: PART_PRICING_CATALOG
    });
  } catch (err) {
    next(err);
  }
}

export async function getCarById(req, res, next) {
  try {
    const { id } = req.params;
    const car = await db.findOne('cars', c => c.id === id);
    if (!car) {
      return res.status(404).json({
        success: false,
        message: `Car with ID '${id}' was not found in the studio showroom.`
      });
    }
    return res.status(200).json({
      success: true,
      car,
      modPricingCatalog: PART_PRICING_CATALOG
    });
  } catch (err) {
    next(err);
  }
}
