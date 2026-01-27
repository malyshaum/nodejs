const fs = require("fs");
const path = require("path");
const winston = require("winston");

const env = process.env.NODE_ENV || "development";
const logDir = path.join(__dirname, "../logs");

const baseFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.splat()
);

const transports = [];

if (env === "production") {
  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
  }
  transports.push(
    new winston.transports.File({
      filename: path.join(logDir, "error.log"),
      level: "error",
      format: winston.format.combine(baseFormat, winston.format.json()),
    })
  );
  transports.push(
    new winston.transports.File({
      filename: path.join(logDir, "combined.log"),
      format: winston.format.combine(baseFormat, winston.format.json()),
    })
  );
} else {
  transports.push(
    new winston.transports.Console({
      format: winston.format.combine(
        baseFormat,
        winston.format.colorize(),
        winston.format.simple()
      ),
    })
  );
}

const logger = winston.createLogger({
  level: env === "production" ? "info" : "debug",
  transports,
});

function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();
  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    logger.info(
      "%s %s %d %dms",
      req.method,
      req.originalUrl,
      res.statusCode,
      Math.round(durationMs)
    );
  });
  next();
}

module.exports = { logger, requestLogger };
