import fetch, { RequestInit, Response } from "node-fetch";
import { logD, logE, logi, logW } from "./common/log";
import { bright, logBrightRed, yellow } from "./common/colors";
import {
  getAccessTokenAuthorization,
  getBasicAuthorizationValue,
  sendTokenRefreshRequest,
} from "./server-authentication";
import { validate_date_str } from "./common/validate";
import { jsonRespToData } from "./common/requests";
import { replace_file } from "./common/filehandler";
import { get_env_param } from "./server-update-file";

export type OnFinallyCallback = () => void;

const LOG_TO_FILE = true;
// Just testing node-fetch
export const fetch_test_1 = (onFinally?: OnFinallyCallback) => {
  // fetching data from localhost:8080 - other server
  logi(bright(yellow("- SENDING - POST-request to localhost:8080/upload..")));
  const url: string = "http://localhost:8080/upload";
  const body = {
    folderName: "test-folder-name_from_server",
    data: {
      just: "some",
      test: ["data"],
    },
  };
  const requestInit: RequestInit = {
    method: "post",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  };
  const promiseResponse = fetch(url, requestInit);
  promiseResponse
    .then((res) => {
      console.log("res.body = ", JSON.stringify(res.body));
    })
    .catch((reason) => {
      console.error(
        "ERROR - error during fetch for url " + url + " . reason: " + reason,
      );
    })
    .finally(() => {
      console.log("Request promiseResponse.finally()");
      onFinally?.(); // call if defined
    });

  logi("end of fetch_test_1 function.");
};

const tokenUrl = "https://auth.polar.com/oauth/token";
export type OnFinallyCallbackWithResponse = (res: Response) => void;
// Common token POST request - for both first time authentication and token refresh
export const send_token_post_request = (
  onFinallyWithRes: OnFinallyCallbackWithResponse,
  isRefresh: boolean,
  refresh_token?: string,
) => {
  // fetching data from localhost:8080 - other server
  logi("- SENDING - POST-request to " + tokenUrl, LOG_TO_FILE);
  const url: string = tokenUrl;
  // Define form params
  const params = new URLSearchParams();
  params.append(
    "grant_type",
    isRefresh ? "refresh_token" : "authorization_code",
  );
  if (isRefresh) {
    params.append("refresh_token", refresh_token ?? "<undefined>");
  } else {
    params.append("code", process.env.AUTH_CODE ?? "rKCTUD");
  }
  // params.append("redirect_uri", "")
  if (isRefresh && params.get("refresh_token") === "<undefined>") {
    logE("ERROR: Refresh token was not given, or was undefined!", LOG_TO_FILE);
    return;
  }

  logBrightRed(
    `auth: (partial)<..${getBasicAuthorizationValue().substring(5, 15)}..>`,
  ); // this is ok, not saved to logs
  // logBrightRed(`code: ${params.get("code")}`);

  const requestInit: RequestInit = {
    method: "post",
    body: params,
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `${getBasicAuthorizationValue()}`,
    },
  };
  const promiseResponse = fetch(url, requestInit);
  let response: Response;
  promiseResponse
    .then((res) => {
      response = res;
      // console.log("res.headers = ", JSON.stringify(res.headers));
      // console.log("res.body = ", JSON.stringify(res.body));
    })
    .catch((reason) => {
      logE(
        "ERROR - error during fetch for url " + url + " . reason: " + reason,
        LOG_TO_FILE,
      );
    })
    .finally(() => {
      logD("Request promiseResponse.finally()", LOG_TO_FILE);
      onFinallyWithRes(response);
    });

  logi(yellow(`token refresh request sent to ${tokenUrl}`), LOG_TO_FILE);
};

// https://www.polaraccesslink.com
// {{baseUrl}}/v4/data/activity/list?from=2026-04-15&to=2026-04-15&features=samples
export const send_v4_activity_get_request = (date_str: string) => {
  logi(
    yellow(
      "- Start of: Sending v4_activity request with date_str -function.. (date_str = " +
        date_str +
        ")",
    ),
  );
  const isValidDateStr = validate_date_str(date_str);
  if (!isValidDateStr) {
    logE(
      "WARNING: was not valid date_str, not sending v4 activity request.. date_str = " +
        date_str,
      true,
    );
    return false; // false = no request sent.
  }
  // Parameters valid

  // Request flow:
  // refresh token -> resolve refresh promise -> only then send activity-request if succesful.

  // TODO: Ensure that token is refreshed! - for now, refresh ALWAYS before request
  sendTokenRefreshRequest().then(
    (_success) => {
      logi(
        "Token refresh was succesful - preparing to send v4_activity fetch request with date_str: " +
          date_str,
        true,
      );
      // SEND the actual request
      if (_success) {
        // token refresh was successful
        const v4_activity_url = `/v4/data/activity/list?from=${date_str}&to=${date_str}&features=samples`;
        const promise_response = _send_v4_get(v4_activity_url);
        if (promise_response == null) {
          logE("v4_activity get returned null-promise!", true);
          return;
        }
        promise_response
          .then(async (res) => {
            _handle_v4_activity_response(res, v4_activity_url, date_str);
          })
          .catch((reason) => {
            logE(
              "ERROR - error during fetch for url " +
                v4_activity_url +
                " . reason: " +
                reason,
              true,
            );
          });
        // end of v4 activity request handling..
      } else {
        // token refresh _success-parameter was NOT true?!
        logE(
          "ERROR: discrepancy! success refresh - BUT _success == false!!",
          true,
        );
      }
    },
    (failure_reason) => {
      logE(
        "ERROR: PREVENTED v4_activity fetch, since there were errors while refreshing token.. failure_reason: " +
          failure_reason,
        true,
      );
    },
  );
  // TODO: end of todo.
  return true; // some requests sent.
};

//** Send v4 authorized get request - please ensure token is valid first */
export const _send_v4_get = (get_url: string) => {
  const url: string = "https://www.polaraccesslink.com" + get_url;
  // Validate v4/data request
  if (!(url.includes("/v4/data") && url.includes("polaraccesslink"))) {
    logW(
      "WARNING - v4-get -request did not contain usual characteristics! url was: " +
        url,
      true,
    );
    return Promise.resolve(null); // preventing further request
  }
  // Define request
  const requestInit: RequestInit = {
    method: "get",
    headers: {
      "Content-Type": "application/json",
      Authorization: `${getAccessTokenAuthorization()}`,
    },
  };
  // Sending the actual request!
  logi("- SENDING - GET-request to " + get_url, LOG_TO_FILE);
  const promiseResponse = fetch(url, requestInit);
  return promiseResponse;
};

const BASE_DATA_PATH = get_env_param("DATA_SAVE_BASE_PATH");
const _handle_v4_activity_response = async (
  res: Response | null,
  v4_activity_url: string,
  date_str: string,
) => {
  logi("Got response from " + v4_activity_url + ". Parsing next..", true);
  logi("res.body = " + JSON.stringify(res?.body));
  if (res != null) {
    const data = await jsonRespToData(res);
    const str_data = JSON.stringify(data);
    logD("v4 response data = " + str_data);
    const file_name = "v4_activities.json";
    const filePath = BASE_DATA_PATH + "/" + date_str + "/" + file_name;
    replace_file(filePath, str_data, true); // Just replacing any existing data file, log_to_file=true
    // TODO: 3 - check if file exists already - (instead of pure replace)
  } else {
    logW("WARNING - v4 response was null!", true);
  }
};
