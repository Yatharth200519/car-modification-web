import { body, validationResult } from 'express-validator';
import { SUPPORTED_LANGUAGES } from '../controllers/translationController.js';

export function validateResult(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed. Please verify input fields.',
      errors: errors.array().map(err => ({
        field: err.path || err.param,
        message: err.msg
      }))
    });
  }
  next();
}

const validLangCodes = SUPPORTED_LANGUAGES.map(l => l.code);

export const registerValidators = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required.')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters.')
    .escape(),
  body('email')
    .trim()
    .notEmpty().withMessage('Email address is required.')
    .isEmail().withMessage('Please enter a valid email address.')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required.')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long.'),
  body('phone')
    .optional({ checkFalsy: true })
    .trim()
    .matches(/^[0-9+\-\s]{8,16}$/).withMessage('Please provide a valid contact number.'),
  body('preferredLanguage')
    .optional()
    .custom(val => validLangCodes.includes(val)).withMessage('Invalid language selection.'),
  validateResult
];

export const loginValidators = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email address is required.')
    .isEmail().withMessage('Please enter a valid email address.')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required.'),
  validateResult
];

export const saveBuildValidators = [
  body('carId')
    .trim()
    .notEmpty().withMessage('Car model identifier is required.'),
  body('name')
    .optional()
    .trim()
    .isLength({ max: 80 }).withMessage('Build project name cannot exceed 80 characters.')
    .escape(),
  body('configuration')
    .isObject().withMessage('Configuration payload must be an object.'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Build notes cannot exceed 500 characters.')
    .escape(),
  validateResult
];
