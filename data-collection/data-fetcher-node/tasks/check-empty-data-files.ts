// NOTE: task for checking and informing if some fetched data seems to be empty (too low data length)

import { bright, cyan, green } from "../common/colors";
import { get_ISO_day_with_diff_days } from "../common/dates";
import { get_file_content, is_file_existing } from "../common/filehandler";
import { logE, logi, logW } from "../common/log";
import { get_env_param } from "../server-update-file";

type FilesCheck = {
  [key: string]: number;
};
type FileStats = {
  missing: number;
  totally_empty: number;
  too_short_content: number;
  ok: number;
  total_files: number;
};
const EPOCH_STAMP_2026_03_25_MS = 1774438486000;
const check_and_log_empty_data_files = () => {
  // FIRST: fetch all valid iso dates since the 2026-03-25
  const current_timestamp = Date.now();
  console.log("current_timestamp= " + String(current_timestamp));
  console.log("EPOCH TIMESTAMP 3.25. = " + String(EPOCH_STAMP_2026_03_25_MS));
  const ms_diff = current_timestamp - EPOCH_STAMP_2026_03_25_MS;
  const ms_in_days = 1000 * 60 * 60 * 24;

  const days_since = ms_diff / ms_in_days;
  const flat_days_since = Math.floor(days_since);
  console.log(
    "Since 2026-03-25, it has been " +
      String(days_since) +
      " days. ms_diff = " +
      String(ms_diff),
  );
  // Checking ALL days for better understanding of collected data.
  const iso_days = [];
  for (let i = 1; i < flat_days_since; i++) {
    // 1 = starting from yesterday
    iso_days.push(get_ISO_day_with_diff_days(-i));
  }

  const data_files_base_path = get_env_param("DATA_SAVE_BASE_PATH");

  const files_to_check_and_empty_lengths: FilesCheck = {
    "activities.json": 100,
    "cardio-load.json": 100,
    "biosensing-skincontacts.json": 100,
    "continuous-heart-rate.json": 100,
    "nightly-recharge.json": 100,
    "sleep.json": 100,
    "v4_activities.json": 100,
  };
  const stats: FileStats = {
    missing: 0,
    totally_empty: 0,
    too_short_content: 0,
    ok: 0,
    total_files: 0,
  };
  for (const day of iso_days) {
    // logi(cyan("checking empty data-files for day: " + day + ".."));
    for (const file in files_to_check_and_empty_lengths) {
      const full_path = `${data_files_base_path}\\${day}\\${file}`;
      const empty_length_limit: number = files_to_check_and_empty_lengths[file];
      // console.log("full path: " + full_path);
      const exists = is_file_existing(full_path);
      if (!exists) {
        logW("MISSING FILE: " + full_path);
        stats.missing += 1;
      } else {
        stats.total_files += 1;
        const content = get_file_content(full_path);
        if (content) {
          const length = content.toString().length;
          if (length <= empty_length_limit) {
            stats.too_short_content += 1;
            logE(
              "FILE HAD TOO SHORT CONTENT LENGTH!! (deemed as EMPTY)! full_path=" +
                full_path,
            );
          } else {
            // NOTE: enable for "green" logging. disabled now for better visibility for errors
            // logi(bright(green(full_path + " - ok.")));
            stats.ok += 1;
          }
        } else {
          logE("FILE HAS EMPTY CONTENT!! full_path: " + full_path);
          stats.totally_empty += 1;
        }
      }
    }
  }
  logi(cyan("checking empty data files finished."));
  logi(
    bright(
      cyan(
        "STATS: " +
          JSON.stringify(stats)
            .replaceAll(",", ",\n  ")
            .replaceAll("{", ",{\n  ")
            .replaceAll("}", ",\n}"),
      ),
    ),
  );
};

check_and_log_empty_data_files();
