import {
  bright,
  cyan,
  LogBrightGreen,
  logBrightRed,
  logBrightyellow,
  magenta,
  red,
} from "./common/colors";
import { Errors } from "./types";

// index.ts for data-fetcher

// ---------------------------
// HELPERS AND CONSTANTS
// ---------------------------

// log-helpers
const LOG_NONE = 0;
const LOG_ERRORS = 1;
const LOG_WARNS = 2;
const LOG_INFOS = 4;
const LOG_DEBUG = 5;
const CURRENT_LOG_LEVEL = LOG_DEBUG; //LOG_INFOS;

// short for log at "info" -level
const logi = (str: string) => {
  if (CURRENT_LOG_LEVEL >= LOG_INFOS) {
    console.log(str);
  }
};
const logE = (str: string) => {
  if (CURRENT_LOG_LEVEL >= LOG_ERRORS) {
    logBrightRed(str);
  }
};
const logW = (str: string) => {
  if (CURRENT_LOG_LEVEL >= LOG_WARNS) {
    logBrightyellow(str);
  }
};
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const logD = (str: string) => {
  if (CURRENT_LOG_LEVEL >= LOG_DEBUG) {
    console.log(bright(magenta(str)));
  }
};
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const logSuccess = (str: string) => {
  if (CURRENT_LOG_LEVEL >= LOG_NONE) {
    LogBrightGreen(str);
  }
};
// Other helpers
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const putError = (key: string, val: string) => {
  if (Object.hasOwn(errors, key)) {
    logW(
      "WARNING - Errors already has existing key " +
        key +
        ".. OVERRIDING OTHER ERROR WITH NEW VALUE",
    );
  }
  errors[key] = val;
};
const getErrorCount = () => Object.keys(errors).length;

// ---------------------------
// FIRST LOGS - Variable initialization
// ---------------------------
logi(cyan("\n- Starting data-fetcher... running index.js"));

// initialize variables (before initialize)
const errors: Errors = {};

// ---------------------------
// INITIALIZER
// ---------------------------
const initialize = () => {
  // initializing data-fetcher and its components
  logi(cyan("\n- initializing data-fetcher..."));

  logi(bright(cyan("\n- data-fetcher initialized.")));
};

// ---------------------------
// MAIN -FUNCTION
// ---------------------------
const main = () => {
  // running logic, any loops or listeners here
  logi(bright(cyan("\n- starting main() for data-fetcher...")));

  logi(cyan("\n- exiting data-fetcher main()..."));
};

// run the actual functions when script is run
initialize();
if (getErrorCount() <= 0) {
  main();
} else {
  logE("ERROR! - errors during initialization! - skipping main()..");
}

// WRAPPING UP..
const errors_count = getErrorCount();
if (errors_count > 0) {
  logE(
    `ERROR: Exiting due to errors during data-fetcher.. errors = ${JSON.stringify(errors)}`,
  );
}

console.log(
  "exiting data-fetcher.. " +
    (errors_count <= 0
      ? "(without errors)"
      : bright(red(`(with ${errors_count} error(s)!)`))),
);
