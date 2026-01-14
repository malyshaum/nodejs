const app = require("./app");
const { logger } = require("./src/logger");

const PORT = Number(process.env.PORT || 3000);
app.listen(PORT, () => logger.info("HTTP Server running at http://localhost:%d", PORT));
