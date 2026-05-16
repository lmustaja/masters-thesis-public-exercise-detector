// server's timed tasks, schedules, etc
import { spawn, SpawnOptionsWithoutStdio } from "node:child_process";
import { bright, cyan, green, logBrightyellow, yellow } from "./common/colors";
import {
  get_ISO_day_with_diff_days,
  get_ISO_today,
  get_ISO_yesterday,
} from "./common/dates";
import { get_file_content } from "./common/filehandler";
import { logD, logE, logi, logW } from "./common/log";
import {
  get_v3_activity_for_date,
  get_v3_cardioload_for_date,
  get_v3_continuousheartrate_for_date,
  get_v3_nightlyrecharge_for_date,
  get_v3_sleep_for_date,
  send_v4_activity_get_request,
} from "./server-fetching";
import { get_env_param, update_env_param } from "./server-update-file";
import { delay_ms } from "./common/timers";

const LAST_CHECK_ENV_PARAM = "LAST_CHECK_TASK_EXECUTED";

export const check_and_fetch_previous_v4_activities = async () => {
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
  if (today_iso === last_checked) {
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
};

/** Fetch all other v3 data */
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

export const get_last_30_iso_dates = (_now = Date.now()) => {
  const iso_dates = []; // format '2026-05-05'
  for (let i = 1; i < 30; i++) {
    const date_str = get_ISO_day_with_diff_days(-i, _now);
    iso_dates.push(date_str);
    logBrightyellow(date_str); // just for dev console
  }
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
