// server's timed tasks, schedules, etc
import { spawn, SpawnOptionsWithoutStdio } from "node:child_process";
import { bright, cyan, green, logBrightyellow, yellow } from "./common/colors";
import {
  get_ISO_day_with_diff_days,
  get_ISO_today,
  get_ISO_yesterday,
} from "./common/dates";
import { is_file_existing } from "./common/filehandler";
import { logD, logE, logi, logW } from "./common/log";
import { send_v4_activity_get_request } from "./server-fetching";
import { get_env_param, update_env_param } from "./server-update-file";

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

  // 1. check what data already exist - put date_str in array
  // NOTE: check last 30 days for now - should be enough for expected server uptime
  const FILE_BASE_PATH = get_env_param("DATA_SAVE_BASE_PATH");
  const missing_activities_for_days = [];
  for (let i = 1; i < 30; i++) {
    const date_str = get_ISO_day_with_diff_days(-i);
    logBrightyellow(date_str); // just for dev console
    // if file existing - expecting it to have full day data- no need to refetch.
    const v4_activities_filename = "v4_activities.json";
    const full_file_path =
      FILE_BASE_PATH + "/" + date_str + "/" + v4_activities_filename;
    const file_exists = is_file_existing(full_file_path);
    if (!file_exists) {
      missing_activities_for_days.push(date_str);
    }
  }
  // 2. for each date in array - fetch the data (have 3 sec sleep between each)
  const delay_ms = (time_ms: number) =>
    new Promise((resl) => setTimeout(resl, time_ms));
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
  check_and_fetch_previous_v3_activities(true); // fetches yesterday's data.
  // this is ok, because will only be triggered once - quick-terminate prevents unnecessary runs for v3 too

  // lastly - save "last fetched" timestamp, so we can prevent unnecessary file-reading
  update_env_param(LAST_CHECK_ENV_PARAM, today_iso);
  return Promise.resolve();
};

/** Fetch all other v3 data */
const V3_SCRIPTS_PATH_ENV = "V3_SCRIPTS_PATH";
export const check_and_fetch_previous_v3_activities = (log_to_file = true) => {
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
