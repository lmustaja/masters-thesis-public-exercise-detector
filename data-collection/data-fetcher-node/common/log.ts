import {
  bright,
  LogBrightGreen,
  logBrightRed,
  logBrightyellow,
  magenta,
} from "./colors";

// log-helpers
export const LOG_NONE = 0;
export const LOG_ERRORS = 1;
export const LOG_WARNS = 2;
export const LOG_INFOS = 4;
export const LOG_DEBUG = 5;
const CURRENT_LOG_LEVEL = LOG_DEBUG; //LOG_INFOS;
let logLevelOverride = CURRENT_LOG_LEVEL;
export const override_log_level = (lvl: number) => {
  if (lvl >= 0 && lvl <= LOG_DEBUG) {
    logLevelOverride = lvl;
  } else {
    logW("Could not override log level! (given: " + String(lvl) + ")");
  }
};
export const get_current_log_level = (): number => logLevelOverride;

export const getTimestamp = (_now = Date.now()): string => {
  const dateISOstr = new Date(_now).toISOString();
  return dateISOstr;
};

export const withTimestamp = (str: string) => {
  return getTimestamp() + " | " + str;
};

// short for log at "info" -level
export const logi = (str: string) => {
  if (logLevelOverride >= LOG_INFOS) {
    console.log(str);
  }
};
export const logE = (str: string) => {
  if (logLevelOverride >= LOG_ERRORS) {
    logBrightRed(str);
  }
};
export const logW = (str: string) => {
  if (logLevelOverride >= LOG_WARNS) {
    logBrightyellow(str);
  }
};

export const logD = (str: string) => {
  if (logLevelOverride >= LOG_DEBUG) {
    console.log(bright(magenta(str)));
  }
};

export const logSuccess = (str: string) => {
  if (logLevelOverride >= LOG_NONE) {
    LogBrightGreen(str);
  }
};
export const LogFailure = (str: string) => {
  if (logLevelOverride >= LOG_NONE) {
    logBrightRed(str);
  }
};
