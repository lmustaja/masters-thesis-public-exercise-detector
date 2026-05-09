import {
  bright,
  LogBrightGreen,
  logBrightRed,
  logBrightyellow,
  magenta,
} from "./colors";

// log-helpers
const LOG_NONE = 0;
const LOG_ERRORS = 1;
const LOG_WARNS = 2;
const LOG_INFOS = 4;
const LOG_DEBUG = 5;
const CURRENT_LOG_LEVEL = LOG_DEBUG; //LOG_INFOS;

// short for log at "info" -level
export const logi = (str: string) => {
  if (CURRENT_LOG_LEVEL >= LOG_INFOS) {
    console.log(str);
  }
};
export const logE = (str: string) => {
  if (CURRENT_LOG_LEVEL >= LOG_ERRORS) {
    logBrightRed(str);
  }
};
export const logW = (str: string) => {
  if (CURRENT_LOG_LEVEL >= LOG_WARNS) {
    logBrightyellow(str);
  }
};

export const logD = (str: string) => {
  if (CURRENT_LOG_LEVEL >= LOG_DEBUG) {
    console.log(bright(magenta(str)));
  }
};

export const logSuccess = (str: string) => {
  if (CURRENT_LOG_LEVEL >= LOG_NONE) {
    LogBrightGreen(str);
  }
};
export const LogFailure = (str: string) => {
  if (CURRENT_LOG_LEVEL >= LOG_NONE) {
    logBrightRed(str);
  }
};
