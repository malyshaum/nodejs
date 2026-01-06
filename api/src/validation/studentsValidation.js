const Joi = require("joi");

const createStudentSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  age: Joi.number().integer().min(1).max(120).required(),
  group: Joi.number().integer().min(1).max(50).required(),
  userId: Joi.string().guid({ version: "uuidv4" }).required(),
});

const patchStudentSchema = Joi.object({
  name: Joi.string().min(2).max(100),
  age: Joi.number().integer().min(1).max(120),
  group: Joi.number().integer().min(1).max(50),
  userId: Joi.string().guid({ version: "uuidv4" }),
}).min(1);

const replaceStudentsSchema = Joi.array().items(
  Joi.object({
    id: Joi.string().required(),
    name: Joi.string().min(2).max(100).required(),
    age: Joi.number().integer().min(1).max(120).required(),
    group: Joi.number().integer().min(1).max(50).required(),
    userId: Joi.string().guid({ version: "uuidv4" }).required(),
  })
);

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
  createStudentSchema,
  patchStudentSchema,
  replaceStudentsSchema,
};
