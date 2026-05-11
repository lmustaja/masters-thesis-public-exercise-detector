import { check_and_refresh_V4_if_needed } from "../server-authentication";
import { LogBrightGreen, logBrightRed } from "../common/colors";

// Expecting new Authorization is done and refresh_token exists

const v4_check_and_refresh = async () => {
  const log_to_file_option = false;
  const resp = await check_and_refresh_V4_if_needed(log_to_file_option);
  if (resp) {
    LogBrightGreen("V4 check and refresh - succesfully completed!");
  } else {
    logBrightRed("V4 check and refresh - FAILED!");
  }
};

v4_check_and_refresh();
