// server's timed tasks, schedules, etc
import { spawn, SpawnOptionsWithoutStdio } from "node:child_process";
import { bright, cyan, green, logBrightyellow, yellow } from "./common/colors";
import {
  get_ISO_day_with_diff_days,
  get_ISO_today,
  get_ISO_yesterday,
} from "./common/dates";
import { get_file_content, is_file_existing } from "./common/filehandler";
import { logD, logE, logi, logW } from "./common/log";
import {
  get_v3_activity_for_date,
  get_v3_biosensing_skincontacts_for_date,
  get_v3_cardioload_for_date,
  get_v3_continuousheartrate_for_date,
  get_v3_nightlyrecharge_for_date,
  get_v3_sleep_for_date,
  send_v4_activity_get_request,
  send_v4_continuous_samples_get_request,
  send_v4_ppi_samples_get_request,
} from "./server-fetching";
import { get_env_param, update_env_param } from "./server-update-file";
import { delay_ms } from "./common/timers";
import { validate_date_str } from "./common/validate";

const LAST_CHECK_ENV_PARAM = "LAST_CHECK_TASK_EXECUTED";

export const check_and_fetch_previous_v4_activities = async (
  ignore_last_checked = false,
) => {
  logi(
    bright(
      green(
        "Running server task: - Check missing v4 activities and fetch them (last 30 days).",
      ),
    ),
    true,
  );
  // Quick return if recently checked
  const today_iso = get_ISO_today();
  const last_checked = get_env_param(LAST_CHECK_ENV_PARAM);
  if (today_iso === last_checked && !ignore_last_checked) {
    logi(
      bright(
        cyan(
          "server task quick-terminated, reason: checked already today, no need to check again.",
        ),
      ),
      true,
    );
    return Promise.resolve();
  }
  // else: continue checking and executing the task

  // 1. check what data already exist - put date_str in array (in helper)
  // NOTE: check last 30 days for now - should be enough for expected server uptime
  const missing_activities_for_days = check_and_list_missing_v4_data();
  // 2. for each date in array - fetch the data (have 3 sec sleep between each)
  for (const date_s of missing_activities_for_days) {
    logW("Fetching activities for missing date: " + date_s, true);
    await delay_ms(2000); // - we dont want to bombard the API - fetching with a bit of delay between days
    send_v4_activity_get_request(date_s); // - handles saving to file.
  }
  if (missing_activities_for_days.length == 0) {
    logi(
      bright(
        green(
          "- No missing fetched v4_activities detected in last 30 days, all ok.",
        ),
      ),
      true,
    );
  }
  // TODO: Implement better way for v3 trigger - for now, this is sufficient
  // Since v4 fetch happens only for yesterday's data -> can run v3 after it
  await delay_ms(2000);
  fetch_all_basic_v3_data_for_yesterday(); // fetches yesterday's v3 data.
  // this is ok, because will only be triggered once - quick-terminate prevents unnecessary runs for v3 too

  // lastly - save "last fetched" timestamp, so we can prevent unnecessary file-reading
  update_env_param(LAST_CHECK_ENV_PARAM, today_iso);
  return Promise.resolve();
};

export const fetch_all_basic_v3_data_for_yesterday = async () => {
  const yesterday_iso_str = get_ISO_yesterday();
  const logging = true;
  get_v3_activity_for_date(yesterday_iso_str, logging);
  await delay_ms(1000);
  get_v3_continuousheartrate_for_date(yesterday_iso_str, logging);
  await delay_ms(1000);
  get_v3_sleep_for_date(yesterday_iso_str, logging);
  await delay_ms(1000);
  get_v3_nightlyrecharge_for_date(yesterday_iso_str, logging);
  await delay_ms(1000);
  get_v3_cardioload_for_date(yesterday_iso_str, logging);
  await delay_ms(1000);
  get_v3_biosensing_skincontacts_for_date(yesterday_iso_str, logging);
};

export type FetchMap = {
  [key: string]: Array<string>;
};
const ENV_DATA_SAVE_PATH = "DATA_SAVE_BASE_PATH";
const ENV_EMPTY_ACTIVITY = "EMPTY_ACTIVITY_DAYS"; // in format: =2026-05-05,2026-05-06
const ENV_EMPTY_SLEEP = "EMPTY_SLEEP_DAYS"; // same format
const ENV_EMPTY_RECHARGE = "EMPTY_NR_DAYS"; // same format
const ENV_EMPTY_CONT_HR = "EMPTY_CONT_HR_DAYS"; // same format
export const fetch_all_last_30_days_v3_data = async (log_to_file: boolean) => {
  logi("Checking and fetching last 30 days v3 data..", log_to_file);
  const data_base_path = get_env_param(ENV_DATA_SAVE_PATH);
  const fetch_map: FetchMap = {
    activities: [],
    "cardio-load": [],
    "continuous-heart-rate": [],
    "nightly-recharge": [],
    sleep: [],
    "biosensing-skincontacts": [],
  };
  // TODO: 1. read the files first, list out what data for what days needs fetching
  // NOTE: fetch last 30 day_strings first
  const last_30_daystrings = get_last_30_iso_dates();
  const from_oldest_to_newest = last_30_daystrings.reverse();
  let total_missing = 0;
  for (const day_str of from_oldest_to_newest) {
    for (const type in fetch_map) {
      await delay_ms(25); // Some delay for live readability
      // TODO: 2. check if A. the file is missing - or has empty content -> refetch
      const file_path = `${data_base_path}\\${day_str}\\${type}.json`;
      logD("checking filepath: " + file_path, log_to_file);
      const exists = is_file_existing(file_path);
      if (!exists) {
        logW("WARNING: missing file: " + file_path, log_to_file);
        total_missing += 1;
        // Putting to fetch_map for easier fetching
        fetch_map[type].push(day_str);
      }
    }
  }
  // NOTE: filtering out known empty files, which would return error from API
  const filtered_fetch_map = filter_out_empties(fetch_map, log_to_file);
  const filtered_remaining = count_fetches(filtered_fetch_map);

  if (filtered_remaining <= 0) {
    logi(
      bright(
        cyan(
          "There were " +
            String(total_missing) +
            " missing v3 data files, but all were filtered out. No remaining fetches.",
        ),
      ),
      log_to_file,
    );
  }

  if (total_missing > 0 && filtered_remaining > 0) {
    logW(
      "WARNING: There were " +
        String(total_missing) +
        " TOTAL missing v3 data files, from where " +
        String(filtered_remaining) +
        " were not filtered out as empties. Fetching them next..",
      log_to_file,
    );
    const max_n = filtered_remaining;
    let n: number = 0;
    for (const key in filtered_fetch_map) {
      const data_type: string = key;
      const days = filtered_fetch_map[key];
      for (const day of days) {
        n += 1;
        logi(
          cyan(
            `- ${n}/${max_n} - Fetching '${data_type}' data for date ${day}`,
          ),
          log_to_file,
        );
        await delay_ms(100);
        // NOTE: adding 1 second delay for each request to not burst-send to API
        fetch_given_type_v3_data(data_type, day, log_to_file);
        await delay_ms(900);
      }
    }
  }
};

export const count_fetches = (fetch_map: FetchMap): number => {
  // counting all fetch array lengths for every key
  let count = 0;
  for (const key in fetch_map) {
    count += fetch_map[key].length;
  }
  return count;
};

export const filter_out_empties = (
  fetch_map: FetchMap,
  log_to_file: boolean,
) => {
  for (const type in fetch_map) {
    const empty_days: Array<string> = get_empty_days(type);
    const days_in_map = fetch_map[type];
    const new_days_arr = [];
    logW(`Known empty missing ${type} days: ${empty_days}`, log_to_file);
    for (const day of days_in_map) {
      if (empty_days.includes(day)) {
        // skip adding that day
        logW(
          `Found missing day '${day}' for '${type}', which is marked empty! - skipping it..`,
          log_to_file,
        );
      } else {
        new_days_arr.push(day);
      }
    }
    fetch_map[type] = new_days_arr;
  }
  logi(
    bright(cyan("Resulting filtered fetch-map: " + JSON.stringify(fetch_map))),
    log_to_file,
  );
  return fetch_map;
};

export const get_empty_days = (type: string) => {
  if (type === "activities") {
    const env_days = get_env_param(ENV_EMPTY_ACTIVITY);
    return env_days ? days_str_to_arr(env_days) : [];
  }
  if (type === "sleep") {
    const env_days = get_env_param(ENV_EMPTY_SLEEP);
    return env_days ? days_str_to_arr(env_days) : [];
  }
  if (type === "nightly-recharge") {
    const env_days = get_env_param(ENV_EMPTY_RECHARGE);
    return env_days ? days_str_to_arr(env_days) : [];
  }
  if (type === "continuous-heart-rate") {
    const env_days = get_env_param(ENV_EMPTY_CONT_HR);
    return env_days ? days_str_to_arr(env_days) : [];
  }
  return [];
};

export const days_str_to_arr = (days_str: string): Array<string> => {
  const arr = [];
  const split_days = days_str.split(",");
  for (const day of split_days) {
    // console.log("split day = ", day);
    if (validate_date_str(day)) {
      arr.push(day);
    }
  }
  return arr;
};

export const fetch_given_type_v4_data = (
  data_type: string,
  date_str: string,
  log_to_file: boolean,
) => {
  if (!validate_date_str(date_str)) {
    logE(`ERROR: Not valid date_str: ${date_str}`, log_to_file);
    return;
  }
  if (data_type === "v4_activity" || data_type === "v4_activities") {
    send_v4_activity_get_request(date_str);
  }
  if (
    data_type === "v4_continuous-heart-rate" ||
    data_type === "v4_heart-rate"
  ) {
    send_v4_continuous_samples_get_request(date_str);
  }
  if (data_type === "v4_ppi-samples") {
    send_v4_ppi_samples_get_request(date_str);
  }
};

export const fetch_given_type_v3_data = (
  data_type: string,
  date_str: string,
  log_to_file: boolean,
) => {
  if (data_type === "activity" || data_type === "activities") {
    get_v3_activity_for_date(date_str, log_to_file);
  }
  if (data_type === "continuous-heart-rate") {
    get_v3_continuousheartrate_for_date(date_str, log_to_file);
  }
  if (data_type === "sleep") {
    get_v3_sleep_for_date(date_str, log_to_file);
  }
  if (data_type === "nightly-recharge") {
    get_v3_nightlyrecharge_for_date(date_str, log_to_file);
  }
  if (data_type === "cardio-load") {
    get_v3_cardioload_for_date(date_str, log_to_file);
  }
  if (data_type === "skincontacts" || data_type === "biosensing-skincontacts") {
    get_v3_biosensing_skincontacts_for_date(date_str, log_to_file);
  }
};

/** Fetch all other v3 data */
/** NOTE: DEPRECATED!! USE THE non-script VERSION INSTEAD! */
const V3_SCRIPTS_PATH_ENV = "V3_SCRIPTS_PATH";
export const check_and_fetch_previous_v3_activities_with_scripts = (
  log_to_file = true,
) => {
  const date_str = get_ISO_yesterday();
  logi(
    bright(
      green(
        "Running v3 check-and-fetch task: fetches all v3 data with old scripts..",
      ),
    ),
    log_to_file,
  );
  const v3_scripts_path = get_env_param(V3_SCRIPTS_PATH_ENV);
  const script_part = "scripts/get-all-data.sh";
  const commands = [script_part, date_str];
  logD("running exec commands " + JSON.stringify(commands), log_to_file);
  const spawn_options: SpawnOptionsWithoutStdio = {
    cwd: `${v3_scripts_path}`,
  };
  const spawned = spawn("bash", [script_part, date_str], spawn_options);
  spawned.stdout.on("data", (chunk) => {
    // process.stdout.write(chunk); Not needed, kept for reference
    // Add some note to server log
    logD(yellow(`${chunk}`), log_to_file);
  });
  spawned.stderr.on("data", (chunk) => {
    // process.stderr.write(chunk); Not needed, kept for reference
    // Also add errors to server log
    logE(`${chunk}`, log_to_file);
  });
  spawned.on("close", (ecode) => {
    logi(cyan("sub-process exited with code " + ecode), log_to_file);
  });
};

export const get_last_x_iso_dates = (
  last_days_amount = 30,
  _now = Date.now(),
) => {
  const iso_dates = []; // format '2026-05-05'
  for (let i = 1; i < last_days_amount; i++) {
    const date_str = get_ISO_day_with_diff_days(-i, _now);
    iso_dates.push(date_str);
    logBrightyellow(date_str); // just for dev console
  }
  return iso_dates;
};

export const get_last_30_iso_dates = (_now = Date.now()) => {
  const iso_dates = get_last_x_iso_dates(30, _now); // format '2026-05-05'
  return iso_dates;
};

export const check_and_list_missing_v4_data = (): Array<string> => {
  const last_30_iso_dates = get_last_30_iso_dates();
  const days_to_refetch_v4_activities: Array<string> = [];
  const data_base_path = get_env_param("DATA_SAVE_BASE_PATH");
  for (const date_str of last_30_iso_dates) {
    const v4_activities_filename = "v4_activities.json";
    const full_file_path =
      data_base_path + "/" + date_str + "/" + v4_activities_filename;
    const file_content = get_file_content(full_file_path);
    if (!file_content) {
      // file doesn't exist
      days_to_refetch_v4_activities.push(date_str);
    } else if (
      // also, if file is almost empty - need to refetch (its ok, check only happens 1 a day)
      file_content.toString().length < 25
    ) {
      // is most likely just empty activity-days, probably because of missed sync - need to refetch
      days_to_refetch_v4_activities.push(date_str);
    }
  }
  logW(
    "WARNING: Found dates of missing or incomplete v4 activities data: " +
      JSON.stringify(days_to_refetch_v4_activities),
  );
  return days_to_refetch_v4_activities;
};
