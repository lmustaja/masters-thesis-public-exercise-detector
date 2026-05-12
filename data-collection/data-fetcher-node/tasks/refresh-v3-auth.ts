import { get_env_param } from "../server-update-file";
import { logi } from "../common/log";
import { reauth_v3_with_code } from "../server-authentication";

// Expecting new Authorization is done and V3_AUTH_CODE replaced in .env

const v3_auth_refresh = () => {
  const v3_authcode_in_env = get_env_param("V3_AUTH_CODE");
  logi("Refreshing auth v3 with auth_code = " + v3_authcode_in_env, true);
  // then send refresh
  reauth_v3_with_code(v3_authcode_in_env ?? "<>", false);
};

v3_auth_refresh();
