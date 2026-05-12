import { get_env_param } from "../server-update-file";
import { logi } from "../common/log";
import { reauth_v4_with_code } from "../server-authentication";

// Expecting new Authorization is done and auth-code replaced in .env

const v4_auth_refresh = () => {
  const authcode_in_env = get_env_param("AUTH_CODE");
  logi("Refreshing auth v4 with auth_code = " + authcode_in_env, true);
  // then send refresh
  reauth_v4_with_code(authcode_in_env ?? "<>", false);
};

v4_auth_refresh();
