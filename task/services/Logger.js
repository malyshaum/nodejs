const os = require("os");

class Logger {
  #isVerboseModeEnabled = false;
  #isQuietModeEnabled = false;

  constructor(verbose = false, quiet = false) {
    this.#isVerboseModeEnabled = verbose;
    this.#isQuietModeEnabled = quiet;
  }

  log(...data) {
    if (this.#isQuietModeEnabled) return; 

    if (this.#isVerboseModeEnabled) {
      console.log("---- VERBOSE LOG ----");
      console.log("Message:", ...data);
      console.log("Timestamp:", new Date().toISOString());
      console.log("OS Platform:", os.platform());
      console.log("Free Memory:", os.freemem());
      console.log("Total Memory:", os.totalmem());
      console.log("CPU:", os.cpus()[0].model);
      console.log("---------------------");
    } else {
      console.log(...data);
    }
  }
}

module.exports = Logger;
