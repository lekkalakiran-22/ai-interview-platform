const { body, param, query, validationResult } = require("express-validator");

const stripAngleBrackets = (value) =>
  typeof value === "string" ? value.replace(/[<>]/g, "") : value;

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const firstError = errors.array()[0];
    return res.status(400).json({
      success: false,
      message: firstError.msg || "Invalid request input.",
    });
  }
  return next();
};

const validateRegister = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Full name is required.")
    .isLength({ min: 2, max: 80 })
    .withMessage("Full name must be between 2 and 80 characters.")
    .customSanitizer(stripAngleBrackets),
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email address is required.")
    .isEmail()
    .withMessage("Please enter a valid email address.")
    .normalizeEmail({ gmail_remove_dots: false }),
  body("password")
    .isString()
    .withMessage("Password is required.")
    .isLength({ min: 6, max: 128 })
    .withMessage("Password must be between 6 and 128 characters."),
  handleValidationErrors,
];

const validateLogin = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email and password are required.")
    .isEmail()
    .withMessage("Please enter a valid email address.")
    .normalizeEmail({ gmail_remove_dots: false }),
  body("password")
    .isString()
    .withMessage("Email and password are required.")
    .notEmpty()
    .withMessage("Email and password are required.")
    .isLength({ max: 128 })
    .withMessage("Invalid password length."),
  handleValidationErrors,
];

const validateStartInterview = [
  body("role")
    .trim()
    .notEmpty()
    .withMessage("Interview role is required")
    .isLength({ max: 80 })
    .withMessage("Interview role is too long.")
    .customSanitizer(stripAngleBrackets),
  body("difficulty")
    .optional()
    .isIn(["Easy", "Medium", "Hard"])
    .withMessage("Difficulty must be Easy, Medium, or Hard."),
  body("questions")
    .optional()
    .toInt()
    .isIn([5, 10, 15, 20])
    .withMessage("Number of questions must be 5, 10, 15, or 20."),
  handleValidationErrors,
];

const validateEvaluation = [
  body("role")
    .trim()
    .notEmpty()
    .withMessage("Role is required for evaluation")
    .isLength({ max: 80 })
    .withMessage("Role name is too long.")
    .customSanitizer(stripAngleBrackets),
  body("difficulty")
    .optional()
    .isIn(["Easy", "Medium", "Hard"])
    .withMessage("Invalid difficulty level."),
  body("answers")
    .isArray({ min: 1, max: 30 })
    .withMessage("No answers provided for evaluation"),
  body("answers.*.question")
    .optional()
    .isString()
    .isLength({ max: 2000 })
    .customSanitizer(stripAngleBrackets),
  body("answers.*.answer")
    .optional()
    .isString()
    .isLength({ max: 10000 })
    .customSanitizer(stripAngleBrackets),
  handleValidationErrors,
];

const validateSaveInterview = [
  body("interviewId")
    .isMongoId()
    .withMessage("Invalid interview ID."),
  body("overallScore")
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage("Overall score must be between 0 and 100."),
  body("technicalScore")
    .optional()
    .isFloat({ min: 0, max: 100 }),
  body("communicationScore")
    .optional()
    .isFloat({ min: 0, max: 100 }),
  body("feedback")
    .optional()
    .isString()
    .isLength({ max: 5000 })
    .customSanitizer(stripAngleBrackets),
  handleValidationErrors,
];

const validateProfileUpdate = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name cannot be empty")
    .isLength({ min: 2, max: 80 })
    .withMessage("Name must be between 2 and 80 characters.")
    .customSanitizer(stripAngleBrackets),
  handleValidationErrors,
];

const validateAdminProfileUpdate = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage("Name must be between 2 and 80 characters.")
    .customSanitizer(stripAngleBrackets),
  body("email")
    .optional()
    .trim()
    .isEmail()
    .withMessage("Please enter a valid email address.")
    .normalizeEmail({ gmail_remove_dots: false }),
  handleValidationErrors,
];

const validateAdminChangePassword = [
  body("currentPassword")
    .isString()
    .notEmpty()
    .withMessage("Current password is required."),
  body("newPassword")
    .isString()
    .isLength({ min: 6, max: 128 })
    .withMessage("New password must be between 6 and 128 characters."),
  handleValidationErrors,
];

const validateAdminSearch = [
  query("keyword")
    .optional()
    .trim()
    .isLength({ max: 80 })
    .withMessage("Search keyword is too long.")
    .customSanitizer(stripAngleBrackets),
  handleValidationErrors,
];

const validatePracticeAnswer = [
  body("interviewId")
    .optional({ values: "falsy" })
    .isMongoId()
    .withMessage("Invalid interview session ID."),
  body("questionIndex")
    .optional()
    .isInt({ min: 0, max: 29 })
    .withMessage("Invalid question index.")
    .toInt(),
  body("question")
    .trim()
    .notEmpty()
    .withMessage("Question text is required.")
    .isLength({ max: 2000 })
    .withMessage("Question text is too long.")
    .customSanitizer(stripAngleBrackets),
  body("answer")
    .trim()
    .notEmpty()
    .withMessage("Please provide an answer before submitting.")
    .isLength({ min: 2, max: 10000 })
    .withMessage("Answer must be between 2 and 10000 characters.")
    .customSanitizer(stripAngleBrackets),
  body("role")
    .optional()
    .trim()
    .isLength({ max: 80 })
    .customSanitizer(stripAngleBrackets),
  body("technology")
    .optional()
    .trim()
    .isLength({ max: 80 })
    .customSanitizer(stripAngleBrackets),
  body("difficulty")
    .optional()
    .isIn(["Easy", "Medium", "Hard"])
    .withMessage("Invalid difficulty level."),
  handleValidationErrors,
];

const validateObjectIdParam = (paramName = "id") => [
  param(paramName)
    .isMongoId()
    .withMessage("Invalid resource ID format."),
  handleValidationErrors,
];

module.exports = {
  handleValidationErrors,
  validateRegister,
  validateLogin,
  validateStartInterview,
  validateEvaluation,
  validatePracticeAnswer,
  validateSaveInterview,
  validateProfileUpdate,
  validateAdminProfileUpdate,
  validateAdminChangePassword,
  validateAdminSearch,
  validateObjectIdParam,
};
