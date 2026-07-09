// Handles Polar API authentication

import { bright, green, logBrightRed, logBrightyellow } from "./common/colors";
import { IncomingMessage } from "node:http";
import { send_v4_token_post_request } from "./server-fetching";
import { logD, logE, logi, logW } from "./common/log";
import { get_env_param, update_env_param } from "./server-update-file";
import { jsonRespToData, jsonRespToDataV3 } from "./common/requests";
import { getMilliseconds, getTimestamp } from "./common/dates";

// Initialize authorization via browser - going to:
// https://auth.polar.com/oauth/authorize?client_id={{clientId}}&response_type=code&scope=activity:read,profile:read

// TODO: Remove this
// mine: https://auth.polar.com/oauth/authorize?client_id=YOUR_CLIENT_ID&response_type=code&scope=activity:read&redirect_uri=http://localhost:8081/authcode
// encoded: https://auth.polar.com/oauth/authorize?client_id=YOUR_CLIENT_ID&response_type=code&scope=activity:read&redirect_uri=http%3A%2F%2Flocalhost%3A8081%2Fauthcode
// NOTE: without redirect_uri: https://auth.polar.com/oauth/authorize?client_id=YOUR_CLIENT_ID&response_type=code&scope=activity:read

// THIS WORKS v
// https://auth.polar.com/oauth/authorize?client_id=YOUR_CLIENT_ID&response_type=code&scope=activity:read%20continuous_samples:read%20ppi_data:read
// scopes: activity:read continuous_samples:read ppi_data:read (but url-endcoded spaces)

// scopes:
// Scopes
// Scope	Description
// activity:read	Allows read access to User's daily activity data
// calendar:read	Allows read access to User's calendar entries
// continuous_samples:read	Allows read access to User's continuous samples
// devices:read	Allows read access to devices User has registered
// nightly_recharge:read	Allows read access to User's nightly recharge information
// ppi_data:read	Allows read access to User's pulse-to-pulse intervals
// profile:read	Allows read access to User's profile, including email, picture etc.
// routes:read	Allows read access to User's Routes information
// skin_contact:read	Allows read access to User's skin contact information
// sleep:read	Allows read access to User's sleep information
// sports:read	Allows read access to Sports and User's Sport Profiles information
// temperature_measurement:read	Allows read access to User's temperature measurement information
// tests:read	Allows read access to User's tests
// training_sessions:read	Allows read access to User's training sessions
// training_targets:read	Allows read access to User's training targets
// user_subscription:read	Allows read access to User's subscriptions

const LOG_TO_FILE = true;

export type TokenData = {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: string;
  jti: string;
  scope: string | Array<string>;
  refresh_after_ms?: number;
};

export type TokenDataV3 = {
  access_token: string;
  token_type: string;
  expires_in: string;
  x_user_id: string;
  refresh_after_ms?: number;
};

let inmemory_tokendata: TokenData = {
  access_token: "",
  refresh_token: "",
  token_type: "",
  expires_in: "",
  jti: "",
  scope: "",
};

export const getBasicAuthorizationValue = () => {
  // using Basic-authorization
  const basic_auth_value = get_env_param("BASIC_AUTH");
  if (basic_auth_value !== null) {
    return "Basic " + basic_auth_value;
  }
  logE(
    "ERROR: Could not read BASIC_AUTH from .env (add base64-encoded clientId:clientSecret as BASIC_AUTH in .env)",
    LOG_TO_FILE,
  );
  // add in ".env"-file(in data-fetcher-node root)
  return "Basic <encodedbasicauth>";
};

export const getV4AccessTokenAuthorization = (): string => {
  const access_token_auth_value = get_env_param("ACCESS_TOKEN");
  if (access_token_auth_value !== null) {
    return "Bearer " + access_token_auth_value;
  }
  logE("ERROR: Could not read ACCESS_TOKEN from .env !!", true);
  return "NOT AVAILABLE";
};

export const ENV_V4_TOKEN_LAST_REFRESH = "LAST_V4_TOKEN_REFRESH";
export const ENV_V4_TOKEN_VALID_UNTIL = "LAST_V4_EXPIRES_AT_MS";
const toV4TokenData = (data: Record<string, string>): boolean => {
  // if data has "access_token" - it was succesful
  if (Object.hasOwn(data, "access_token")) {
    logD("valid token-data.. Extracting data to tokenData...");
    const tokenData: TokenData = {
      access_token: data?.["access_token"],
      refresh_token: data?.["refresh_token"],
      token_type: data?.["token_type"],
      expires_in: data?.["expires_in"],
      jti: data?.["jti"],
      scope: data?.["scope"],
    };
    inmemory_tokendata = tokenData; // cache in memory
    logD("extracted tokenData: " + JSON.stringify(tokenData));
    logD("Saving refresh_token also to .env...");
    update_env_param("REFRESH_TOKEN", tokenData.refresh_token);
    update_env_param("ACCESS_TOKEN", tokenData.access_token);
    const current_milliseconds = getMilliseconds();
    update_env_param(ENV_V4_TOKEN_LAST_REFRESH, `${current_milliseconds}`);
    tokenData.refresh_after_ms =
      current_milliseconds + Number(tokenData?.expires_in) * 1000;
    logD("Refresh token after " + getTimestamp(tokenData.refresh_after_ms));
    update_env_param(ENV_V4_TOKEN_VALID_UNTIL, `${tokenData.refresh_after_ms}`);
    return true; // success
  } else {
    logW("WARNING: there was no token in given data!");
  }
  return false; // othwerise failure
};

// NOTE: Deprecated - callback which server would receive, but v4 api sents to localhost/
// without correct port -> unusable directly.
export const onV4AuthCallback = (req: IncomingMessage) => {
  // no need to handle response here, handled in server-main.ts

  // Just printing the request url and body for now.
  logBrightyellow(`request url = ${req.url}`);
  // logBrightyellow(`request body = ${JSON.stringify(req.)}`);

  // picking code from the url
  const authcode = req.url?.split("?code=")[1]; // pick latter part
  logBrightRed("picked authcode: " + authcode);
  // save auth token to .env
  update_env_param("AUTH_CODE", authcode ?? "");
  reauth_v4_with_code(authcode ?? "<unknown>");
};

export const reauth_v4_with_code = (
  authcode: string,
  log_to_file: boolean = LOG_TO_FILE,
) => {
  // do quick validation of the authcode
  if (authcode?.length === 6) {
    // then, send token request
    send_v4_token_post_request(
      async (finallyRes) => {
        const data = await jsonRespToData(finallyRes);
        logD("token response data = " + JSON.stringify(data), log_to_file);
        const wasSuccess = toV4TokenData(data);
        // if data has "access_token" - it was successful
        if (wasSuccess) {
          logi(
            bright(
              green(
                "v4 reauth - token refresh succesful - extracted to tokenData..",
              ),
            ),
            log_to_file,
          );
        } else {
          logE(
            "ERROR getting valid tokenData from token-request!",
            log_to_file,
          );
        }
      },
      false, // Not a refresh = false
      authcode,
      log_to_file,
    );
  }
};

export const getPartialV4RefreshToken = (): string => {
  return `<..${getV4RefreshToken(LOG_TO_FILE).substring(6, 14)}..>`;
};

const getV4RefreshToken = (log_to_file: boolean = LOG_TO_FILE): string => {
  // first check the inmemory data
  if (inmemory_tokendata?.refresh_token) {
    logD(
      "returning inmemory refresh_token... (substr value = " +
        inmemory_tokendata?.refresh_token.substring(5, 15) +
        ")",
      log_to_file,
    );
    return inmemory_tokendata.refresh_token;
  }
  // secondly, get from .env if there is one
  const env_refresh_token = get_env_param("REFRESH_TOKEN");
  if (env_refresh_token) {
    logD(
      "returning .env REFRES_TOKEN... (substr value = " +
        env_refresh_token.substring(5, 15) +
        ")",
      log_to_file,
    );
    return env_refresh_token;
  }
  // otherwise, report missing token
  logW(
    "WARNING - no refresh_token found! did you authorize first to get authcode and with it - first tokens?",
    log_to_file,
  );
  return "";
};

export const is_v4_token_still_valid = (log_to_file: boolean = LOG_TO_FILE) => {
  const current_ms = getMilliseconds();
  const env_valid_until = get_env_param(ENV_V4_TOKEN_VALID_UNTIL);
  if (env_valid_until != null) {
    const env_valid_until_ms = Number(env_valid_until);
    logD(
      "- is v4 token still valid, env_valid_until_ms=" +
        env_valid_until_ms +
        ", current_ms=" +
        current_ms,
    );
    if (current_ms < env_valid_until_ms) {
      const valid_minutes = Number(env_valid_until_ms - current_ms) / 60000;
      logi(
        bright(
          green(
            `- V4 Token is still valid for another ${valid_minutes} minutes..`,
          ),
        ),
        log_to_file,
      );
      return true;
    }
  }
  // TOKEN no longer valid! - needs refreshing
  logW("- V4 Token no longer valid!");
  return false;
};

export const check_and_refresh_V4_if_needed = async (
  log_to_file: boolean = LOG_TO_FILE,
): Promise<boolean> => {
  logi("- Checking first if v4 token is still valid..", log_to_file);
  if (is_v4_token_still_valid(log_to_file)) {
    return Promise.resolve(true); // just instant return
  }
  // If token no longer valid, refresh it
  logi(
    "v4 token needs to be refreshed.. sending v4 token request..",
    log_to_file,
  );
  const executor = (
    onSuccess: (_success: boolean) => void,
    onFailure: (reason: string) => void,
  ) => {
    // executor code
    sendV4TokenRefreshRequest(log_to_file).then(
      (_success) => {
        logi("v4 Token refresh was succesful", log_to_file);
        // SEND the actual request
        if (_success) {
          // token refresh was successful
          onSuccess(true);
        } else {
          // token refresh _success-parameter was NOT true?!
          logE(
            "ERROR: discrepancy! success refresh - BUT _success == false!!",
            log_to_file,
          );
          onSuccess(false);
        }
      },
      (failure_reason) => {
        logE(
          "ERROR: there were errors while refreshing token.. failure_reason: " +
            failure_reason,
          log_to_file,
        );
        onFailure(failure_reason);
      },
    );
  };
  const refreshPromise = new Promise(executor);
  return refreshPromise;
};

export const sendV4TokenRefreshRequest = async (
  log_to_file: boolean = LOG_TO_FILE,
): Promise<boolean> => {
  const IS_REFRESH = true;
  const refresh_token = getV4RefreshToken(log_to_file);
  const executor = (
    onSuccess: (val: boolean) => void,
    onFailure: (reason: string) => void,
  ) => {
    // executor code
    if (refresh_token.length > 1) {
      send_v4_token_post_request(
        async (finallyRes) => {
          logi("got response from token refresh -request..", log_to_file);
          const data = await jsonRespToData(finallyRes);
          logD("token response data = " + JSON.stringify(data), log_to_file);
          const wasSuccess = toV4TokenData(data);
          // if data has "access_token" - it was succesful
          if (wasSuccess) {
            logi(
              bright(
                green(
                  "Successful token-refresh request! Extracted data to tokenData...",
                ),
              ),
              log_to_file,
            );
            onSuccess(wasSuccess);
          } else {
            logE(
              "ERROR getting valid tokenData from token-refresh return-response!",
              log_to_file,
            );
            onFailure(
              "Error getting valid tokenData from token-refresh return response..",
            );
          }
        },
        IS_REFRESH,
        getV4RefreshToken(),
        log_to_file,
      );
    } else {
      logW(
        "WARNING! - no refresh_token found! preventing token request with empty token..",
        log_to_file,
      );
      onFailure("No refresh token found! request prevented.");
    }
  };
  const promise = new Promise(executor);

  return promise; // return promise with executor
};

// **
// V3 Authorization and token handling
// **

// NOTE: https://flow.polar.com/oauth2/authorization?response_type=code&client_id=YOUR_CLIENT_ID
// Start authentication by going to auth-url in browser (use correct client_id)
export type OnFinallyV3CallbackResponse = (res: Response) => void;
//POST https://polarremote.com/v2/oauth2/token
export const send_v3_token_post_request = (
  resCallback: OnFinallyV3CallbackResponse,
  auth_code: string,
  log_to_file: boolean = LOG_TO_FILE,
) => {
  const v3_token_url: string = `https://polarremote.com/v2/oauth2/token`;
  const params = new URLSearchParams();
  params.append("grant_type", "authorization_code");
  params.append("code", auth_code ?? "<unknown>");
  // params.append("redirect_uri", "")
  logBrightRed(`code: ${params.get("code")}`);
  if (params.get("code") === "<unknown>") {
    logE("ERROR: authcode was not valid!, or was not found!", log_to_file);
    return;
  }

  const requestInit: RequestInit = {
    method: "post",
    body: params,
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `${getBasicAuthorizationValue()}`,
    },
  };
  const promiseResponse: Promise<Response> = fetch(v3_token_url, requestInit);
  promiseResponse.then(
    (_success_response) => {
      resCallback(_success_response);
    },
    (failure_reason) => {
      logE(
        "ERROR: v3 token request was failure! reason:" + failure_reason,
        log_to_file,
      );
    },
  );

  return true; // some request sent.
};

export const reauth_v3_with_code = (
  authcode: string,
  log_to_file: boolean = LOG_TO_FILE,
) => {
  // do quick validation of the authcode
  if (authcode?.length > 10) {
    // then, send token request
    logi("v3 authcode seems valid, sending v3 token request..", log_to_file);
    send_v3_token_post_request(
      async (finallyRes: Response) => {
        const data = await jsonRespToDataV3(finallyRes);
        logD("v3 token response data = " + JSON.stringify(data), log_to_file);
        const wasSuccess = toV3TokenData(data);
        // if data has "access_token" - it was successful
        if (wasSuccess) {
          logi(
            bright(
              green(
                "v3 reauth - token fetch succesful - extracted to tokenData..",
              ),
            ),
            log_to_file,
          );
        } else {
          logE(
            "ERROR getting valid tokenData from token-request!",
            log_to_file,
          );
        }
      },
      authcode,
      log_to_file,
    );
  }
};

export const ENV_V3_TOKEN_LAST_REFRESH = "LAST_V3_TOKEN_REFRESH";
export const ENV_V3_TOKEN_VALID_UNTIL = "LAST_V3_EXPIRES_AT_MS";
const toV3TokenData = (data: Record<string, string>): boolean => {
  // if data has "access_token" - it was succesful
  if (Object.hasOwn(data, "access_token")) {
    logD("valid token-data.. Extracting data to tokenData...");
    const tokenData: TokenDataV3 = {
      access_token: data?.["access_token"],
      token_type: data?.["token_type"],
      expires_in: data?.["expires_in"],
      x_user_id: data?.["x_user_id"],
    };
    logD("extracted v3 tokenData: " + JSON.stringify(tokenData));
    update_env_param("V3_ACCESS_TOKEN", tokenData.access_token);
    const current_milliseconds = getMilliseconds();
    update_env_param(ENV_V3_TOKEN_LAST_REFRESH, `${current_milliseconds}`);
    tokenData.refresh_after_ms =
      current_milliseconds + Number(tokenData?.expires_in) * 1000;
    logD("Refresh token after " + getTimestamp(tokenData.refresh_after_ms));
    update_env_param(ENV_V3_TOKEN_VALID_UNTIL, `${tokenData.refresh_after_ms}`);
    return true; // success
  } else {
    logW("WARNING: there was no token in given data!");
  }
  return false; // othwerise failure
};

export const getV3AccessTokenAuthorization = (): string | boolean => {
  const access_token_auth_value = get_env_param("V3_ACCESS_TOKEN");
  if (access_token_auth_value !== null) {
    return "Bearer " + access_token_auth_value;
  }
  logE("ERROR: Could not read V3_ACCESS_TOKEN from .env !!", true);
  return false;
};
