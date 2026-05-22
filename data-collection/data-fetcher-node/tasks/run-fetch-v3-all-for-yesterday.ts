import { get_ISO_yesterday } from "../common/dates";
import { logi } from "../common/log";
import {
  get_v3_activity_for_date,
  get_v3_all_exercises,
  get_v3_biosensing_skincontacts_for_date,
  get_v3_cardioload_for_date,
  get_v3_continuousheartrate_for_date,
  get_v3_nightlyrecharge_for_date,
  get_v3_sleep_for_date,
} from "../server-fetching";

const run_v3_all_data_for_yesterday = () => {
  const yesterday_iso_str = get_ISO_yesterday();
  // send v3 request with today date_str
  const log_to_file = true;
  logi(
    `Fetching v3 fetch all for date ${yesterday_iso_str} - with task`,
    log_to_file,
  );
  get_v3_activity_for_date(yesterday_iso_str, log_to_file);
  get_v3_cardioload_for_date(yesterday_iso_str, log_to_file);
  get_v3_continuousheartrate_for_date(yesterday_iso_str, log_to_file);
  get_v3_sleep_for_date(yesterday_iso_str, log_to_file);
  get_v3_nightlyrecharge_for_date(yesterday_iso_str, log_to_file);
  get_v3_biosensing_skincontacts_for_date(yesterday_iso_str, log_to_file);
  get_v3_all_exercises(log_to_file);
};

run_v3_all_data_for_yesterday();
