import {
  bright,
  LogBrightGreen,
  logBrightRed,
  logBrightyellow,
  magenta,
  strip_away_formatting,
} from "./colors";
import { get_ISO_today, getTimestamp } from "./dates";
import { append_to_file } from "./filehandler";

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

export const withTimestamp = (str: string) => {
  return getTimestamp() + " | " + str;
};
export const withDef = (def: string, str: string) => {
  return `[${def}] ${str}`;
};

export const get_logfile_path = (_now = Date.now()): string => {
  const today = get_ISO_today(_now);
  const log_file_path = `server/logs/${today}.log`;
  return log_file_path;
};

const append_to_log_def = (def: string, str: string) => {
  const cleaned_str = strip_away_formatting(str);
  append_to_file(
    get_logfile_path(),
    withTimestamp(withDef(def, cleaned_str + "\n")),
  );
};

// short for log at "info" -level
export const logi = (str: string, log_to_file: boolean = false) => {
  if (logLevelOverride >= LOG_INFOS) {
    console.log(str);
    if (log_to_file) {
      append_to_log_def("INFO", str);
    }
  }
};
export const logE = (str: string, log_to_file: boolean = false) => {
  if (logLevelOverride >= LOG_ERRORS) {
    logBrightRed(str);
    if (log_to_file) {
      append_to_log_def("ERROR", str);
    }
  }
};
export const logW = (str: string, log_to_file: boolean = false) => {
  if (logLevelOverride >= LOG_WARNS) {
    logBrightyellow(str);
    if (log_to_file) {
      append_to_log_def("WARN", str);
    }
  }
};

export const logD = (str: string, log_to_file: boolean = false) => {
  if (logLevelOverride >= LOG_DEBUG) {
    console.log(bright(magenta(str)));
    if (log_to_file) {
      append_to_log_def("DEBG", str);
    }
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
