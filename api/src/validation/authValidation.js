const Joi = require("joi");

const registerSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  surname: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().max(200).required(),
  password: Joi.string().min(6).max(200).required(),
  role: Joi.string().valid("student", "teacher", "admin").default("student"),
});

const loginSchema = Joi.object({
  email: Joi.string().email().max(200).required(),
  password: Joi.string().min(6).max(200).required(),
});

function validate(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false });
    if (error) {
      return res.status(400).json({
        error: "Validation failed",
        details: error.details.map(d => d.message),
      });
    }
    req.body = value;
    next();
  };
}

module.exports = {
  validate,
  registerSchema,
  loginSchema,
};
