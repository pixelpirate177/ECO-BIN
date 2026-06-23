import { body, validationResult } from 'express-validator';

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }
  const extractedErrors = [];
  errors.array().map(err => extractedErrors.push({ [err.path]: err.msg }));

  return res.status(422).json({
    errors: extractedErrors,
  });
};

export const userSignupRules = () => {
  return [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  ];
};

export const userLoginRules = () => {
  return [
    body('email').if(body('loginToken').not().exists()).isEmail().withMessage('Please provide a valid email'),
    body('password').if(body('loginToken').not().exists()).notEmpty().withMessage('Password is required'),
    body('loginToken').optional().notEmpty().withMessage('Login token cannot be empty if provided'),
  ];
};

export const updateProfileRules = () => {
  return [
    body('name').optional().notEmpty().withMessage('Name cannot be empty'),
    body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  ];
};

export const createRewardRules = () => {
  return [
    body('rewardName').notEmpty().withMessage('Reward name is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('requiredCredits').isNumeric().withMessage('Required credits must be a number'),
    body('category').notEmpty().withMessage('Category is required'),
  ];
};
