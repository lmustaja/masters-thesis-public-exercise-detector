import { bright, cyan } from "../common/colors";
import { logD, logE, logi } from "../common/log";
import { delay_ms } from "../common/timers";
import { validate_date_str } from "../common/validate";
import { fetch_given_type_v3_data } from "../server-tasks";

logi(bright(cyan("running 'fetch-for-date.ts'-task!")));

const log_to_file = true;
// Params for script, needed "date_str" and "data_type"
const arg1 = process.argv[2];
const arg2 = process.argv[3];
// const arg3 = process.argv[4];
const VALID_TYPES = [
  "activities",
  "cardio-load",
  "continuous-heart-rate",
  "nightly-recharge",
  "sleep",
  "biosensing-skincontacts",
];
const validate_args = (arg1: string, arg2: string) => {
  if (!validate_date_str(arg1)) {
    logE("Error: Non-valid date_str given, date_str = " + arg1, log_to_file);
    process.exit(1);
  }
  logD("arg1 (date_str) ok. arg1: " + arg1, log_to_file);
  if (!VALID_TYPES.includes(arg2)) {
    logE("Error: Non-valid DATA-TYPE given, arg2 = " + arg2, log_to_file);
    process.exit(1);
  }
  logD("arg2 (data_type) ok. arg2: '" + arg2 + "'", log_to_file);
};

validate_args(arg1, arg2);

const fetch_data_for_date = async (date_str: string, data_type: string) => {
  logi(
    cyan(
      `[fetch-for-date -script] Fetching '${data_type}' data for date ${date_str}`,
    ),
    log_to_file,
  );

  await delay_ms(100);
  fetch_given_type_v3_data(data_type, date_str, log_to_file);
};

const date_str = arg1;
const type = arg2;
fetch_data_for_date(date_str, type);

logi(bright(cyan("'fetch-for-date.ts' finished!")));
