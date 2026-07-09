import { bright, cyan } from "../common/colors";
import { logD, logE, logi } from "../common/log";
import { delay_ms } from "../common/timers";
import {
  fetch_given_type_v3_data,
  fetch_given_type_v4_data,
  get_last_x_iso_dates,
} from "../server-tasks";

logi(bright(cyan("running 'fetch-type-for-last-30-days.ts'-task!")));

const log_to_file = true;
// Params for script, needed "data_type"
const arg1 = process.argv[2]; // type  -    "activities"
// const arg3 = process.argv[4];
const VALID_TYPES = [
  "activities",
  "cardio-load",
  "continuous-heart-rate",
  "nightly-recharge",
  "sleep",
  "biosensing-skincontacts",
];
const VALID_V4_TYPES = [
  "v4_activities",
  "v4_continuous-heart-rate",
  "v4_ppi-samples",
];
const validate_args = (arg1: string) => {
  if (!VALID_TYPES.includes(arg1) && !VALID_V4_TYPES.includes(arg1)) {
    logE("Error: Non-valid DATA-TYPE given, arg2 = " + arg1, log_to_file);
    process.exit(1);
  }
  logD("arg1 (date_str) ok. arg1: " + arg1, log_to_file);
};

validate_args(arg1);

const fetch_data_for_date = async (data_type: string) => {
  logi(
    cyan(
      `[fetch-for-date -script] Fetching '${data_type}' data for last 30 days`,
    ),
    log_to_file,
  );

  await delay_ms(100);

  let fetch_func = (typ: string, date_str: string, log_to_file: boolean) => {
    logD("fetch_func args: " + String([typ, date_str, log_to_file]));
    return;
  };
  if (VALID_TYPES.includes(data_type)) {
    logi("using v3 data fetching..", log_to_file);
    fetch_func = fetch_given_type_v3_data;
  } else if (VALID_V4_TYPES.includes(arg1)) {
    logi("using v4 data fetching..", log_to_file);
    fetch_func = fetch_given_type_v4_data;
  } else {
    logE(
      "ERROR: given data-type not in valid v3 or v4 types! Add in 'fetch-for-date.ts'.",
    );
  }

  const last_30_days = get_last_x_iso_dates(30);
  let n = 0;
  for (const date_str of last_30_days) {
    n += 1;
    logi(
      cyan(
        `Fetching ${n}/${last_30_days.length} - ${data_type} data for date_str: ${date_str}`,
      ),
    );
    await delay_ms(5000); // 5 sec delay between requests to not overload API
    fetch_func(data_type, date_str, log_to_file);
  }
};

const type = arg1;
fetch_data_for_date(type);

logi(bright(cyan("'fetch-type-for-last-30-days.ts' finished!")));
