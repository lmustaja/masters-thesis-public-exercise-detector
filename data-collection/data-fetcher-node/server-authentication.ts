// Handles Polar API authentication

import { logBrightRed, logBrightyellow } from "./common/colors";
import { IncomingMessage } from "node:http";
import { send_token_post_request } from "./server-fetching";
import { logD, logE, logi, logW } from "./common/log";
import { get_env_param, update_env_param } from "./server-update-file";
import { jsonRespToData } from "./common/requests";

// Initialize authorization via browser - going to:
// https://auth.polar.com/oauth/authorize?client_id={{clientId}}&response_type=code&scope=activity:read,profile:read

// TODO: Remove this
// mine: https://auth.polar.com/oauth/authorize?client_id=YOUR_CLIENT_ID&response_type=code&scope=activity:read&redirect_uri=http://localhost:8081/authcode
// encoded: https://auth.polar.com/oauth/authorize?client_id=YOUR_CLIENT_ID&response_type=code&scope=activity:read&redirect_uri=http%3A%2F%2Flocalhost%3A8081%2Fauthcode
// without redirect_uri: https://auth.polar.com/oauth/authorize?client_id=YOUR_CLIENT_ID&response_type=code&scope=activity:read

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

export const getAccessTokenAuthorization = (): string => {
  const access_token_auth_value = get_env_param("ACCESS_TOKEN");
  if (access_token_auth_value !== null) {
    return "Bearer " + access_token_auth_value;
  }
  logE("ERROR: Could not read ACCESS_TOKEN from .env !!", true);
  return "NOT AVAILABLE";
};

const toTokenData = (data: Record<string, string>): boolean => {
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
    // TODO: Calculate token expiry timestamp and save that - for detecting refreshing need more easily
    // -- token expiry calculations
    return true; // success
  } else {
    logW("WARNING: there was no token in given data!");
  }
  return false; // othwerise failure
};

export const onAuthCallback = (req: IncomingMessage) => {
  // no need to handle response here, handled in server-main.ts
  // TODO: Read authcode and send first token-response to get access-token and refreshtoken

  // Just printing the request url and body for now.
  logBrightyellow(`request url = ${req.url}`);
  // logBrightyellow(`request body = ${JSON.stringify(req.)}`);

  // picking code from the url
  const authcode = req.url?.split("?code=")[1]; // pick latter part
  logBrightRed("picked authcode: " + authcode);
  // save auth token to .env
  update_env_param("AUTH_CODE", authcode ?? "");
  // do quick validation of the authcode
  if (authcode?.length === 6) {
    // then, send token request
    send_token_post_request(async (finallyRes) => {
      const data = await jsonRespToData(finallyRes);
      logD("token response data = " + JSON.stringify(data), LOG_TO_FILE);
      const wasSuccess = toTokenData(data);
      // if data has "access_token" - it was succesful
      if (wasSuccess) {
        logi("token refresh succesful - extracted to tokenData..", LOG_TO_FILE);
      } else {
        logE("ERROR getting valid tokenData from token-request!", LOG_TO_FILE);
      }
    }, false); // Not a refresh = false
  }
};

export const getPartialRefreshToken = (): string => {
  return `<..${getRefreshToken().substring(6, 14)}..>`;
};

const getRefreshToken = (): string => {
  // first check the inmemory data
  if (inmemory_tokendata?.refresh_token) {
    logD(
      "returning inmemory refresh_token... (substr value = " +
        inmemory_tokendata?.refresh_token.substring(5, 15) +
        ")",
      LOG_TO_FILE,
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
      LOG_TO_FILE,
    );
    return env_refresh_token;
  }
  // otherwise, report missing token
  logW(
    "WARNING - no refresh_token found! did you authorize first to get authcode and with it - first tokens?",
    LOG_TO_FILE,
  );
  return "";
};

export const sendTokenRefreshRequest = async (): Promise<boolean> => {
  const IS_REFRESH = true;
  const refresh_token = getRefreshToken();
  const executor = (
    onSuccess: (val: boolean) => void,
    onFailure: (reason: string) => void,
  ) => {
    // executor code
    if (refresh_token.length > 1) {
      send_token_post_request(
        async (finallyRes) => {
          logi("got response from token refresh -request..");
          const data = await jsonRespToData(finallyRes);
          logD("token response data = " + JSON.stringify(data));
          const wasSuccess = toTokenData(data);
          // if data has "access_token" - it was succesful
          if (wasSuccess) {
            logi(
              "Successful token-refresh request! Extracted data to tokenData...",
              LOG_TO_FILE,
            );
            onSuccess(wasSuccess);
          } else {
            logE(
              "ERROR getting valid tokenData from token-refresh return-response!",
              LOG_TO_FILE,
            );
            onFailure(
              "Error getting valid tokenData from token-refresh return response..",
            );
          }
        },
        IS_REFRESH,
        getRefreshToken(),
      );
    } else {
      logW(
        "WARNING! - no refresh_token found! preventing token request with empty token..",
        LOG_TO_FILE,
      );
      onFailure("No refresh token found! request prevented.");
    }
  };
  const promise = new Promise(executor);

  return promise; // return promise with executor
};
