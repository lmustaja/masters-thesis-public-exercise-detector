import { logE, logi } from "../common/log";
import { _register_v3_user } from "../server-fetching";
import { get_env_param } from "../server-update-file";

const register_v3_user = () => {
  // send v3 request with today date_str
  const log_to_file = true;
  const user_id = get_env_param("V3_USER_ID");
  logi("registering v3 user, user_id: " + user_id, log_to_file);
  if (user_id != null) {
    _register_v3_user(user_id, log_to_file); // false = no logging to file
  } else {
    logE("ERROR: user_id was null (check .env for V3_USER_ID)!!", log_to_file);
  }
  //
};

register_v3_user();
