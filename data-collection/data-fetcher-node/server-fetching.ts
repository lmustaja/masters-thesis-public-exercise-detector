import fetch, { RequestInit, Response } from "node-fetch";
import { logD, logE, logi, logW } from "./common/log";
import { bright, green, logBrightRed, yellow } from "./common/colors";
import {
  check_and_refresh_V4_if_needed,
  getV4AccessTokenAuthorization,
  getBasicAuthorizationValue,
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
export const send_v4_token_post_request = (
  onFinallyWithRes: OnFinallyCallbackWithResponse,
  isRefresh: boolean,
  refresh_token_or_auth_code: string,
  log_to_file: boolean = LOG_TO_FILE,
) => {
  // fetching data from localhost:8080 - other server
  logi("- SENDING - POST-request to " + tokenUrl, log_to_file);
  const url: string = tokenUrl;
  // Define form params
  const params = new URLSearchParams();
  params.append(
    "grant_type",
    isRefresh ? "refresh_token" : "authorization_code",
  );
  if (isRefresh) {
    params.append("refresh_token", refresh_token_or_auth_code ?? "<undefined>");
  } else {
    params.append("code", refresh_token_or_auth_code ?? "<unknown>");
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
        log_to_file,
      );
    })
    .finally(() => {
      logD("Request promiseResponse.finally()", log_to_file);
      onFinallyWithRes(response);
    });

  logi(yellow(`token refresh request sent to ${tokenUrl}`), log_to_file);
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
  const v4_activity_url = `/v4/data/activity/list?from=${date_str}&to=${date_str}&features=samples`;
  const promise_response = _send_v4_get(v4_activity_url);
  if (promise_response == null) {
    logE("v4_activity get returned null-promise!", true);
    return false; // no request sent!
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
  return true; // some requests sent.
};

//** Send v4 authorized get request - please ensure token is valid first */
export const _send_v4_get = async (
  get_url: string,
): Promise<Response | null> => {
  const url: string = "https://www.polaraccesslink.com" + get_url;
  // Validate v4/data request
  if (!(url.includes("/v4/data") && url.includes("polaraccesslink"))) {
    logW(
      "WARNING - v4-get -request did not contain usual characteristics! url was: " +
        url,
      LOG_TO_FILE,
    );
    return Promise.resolve(null); // preventing further request
  }

  // Ensure the v4 token is valid before this request
  const v4_ensured_succesfully = await check_and_refresh_V4_if_needed();
  // Only refreshes if needs refreshing - otherwise instantly returns true promise
  if (!v4_ensured_succesfully) {
    logE(
      "ERROR - error during refreshing v4 token for url " + url,
      LOG_TO_FILE,
    );
    return Promise.resolve(null);
  }
  // Otherwise - token refresh was successful
  logi(
    green(
      "v4 Token ensured succesfully - preparing to send v4 fetch request, url: " +
        url,
    ),
    LOG_TO_FILE,
  );
  // Sending the actual request!
  // Define request
  const requestInit: RequestInit = {
    method: "get",
    headers: {
      "Content-Type": "application/json",
      Authorization: `${getV4AccessTokenAuthorization()}`, // with new token
    },
  };
  logi("- SENDING - GET-request to " + get_url, LOG_TO_FILE);
  const promise_response = fetch(url, requestInit);
  return promise_response;
};

const BASE_DATA_PATH = get_env_param("DATA_SAVE_BASE_PATH");
const _handle_v4_activity_response = async (
  res: Response | null,
  v4_activity_url: string,
  date_str: string,
) => {
  logi(
    "Got response from " + v4_activity_url + ". Parsing next..",
    LOG_TO_FILE,
  );
  const respose_status = res?.status ?? -1;
  const status_success = respose_status == 200;
  const status_error = respose_status >= 400;
  const message = `response status: ${respose_status} `;
  if (status_success) {
    logi(bright(green(message)), LOG_TO_FILE);
  } else if (status_error) {
    logE(message, LOG_TO_FILE);
  } else {
    logi(message, LOG_TO_FILE);
  }
  // logD("res.body = " + JSON.stringify(res?.body));
  if (res != null) {
    if (respose_status === 200) {
      const data = await jsonRespToData(res);
      const str_data = JSON.stringify(data);
      logD("v4 response data = " + str_data);
      const file_name = "v4_activities.json";
      const filePath = BASE_DATA_PATH + "/" + date_str + "/" + file_name;
      replace_file(filePath, str_data, true); // Just replacing any existing data file, log_to_file=true
      // TODO: 3 - check if file exists already - (instead of pure replace)
    } else {
      // response status something else
      logE(
        "ERROR: received non-200 response! status was: " +
          String(respose_status),
      );
    }
  } else {
    logW("WARNING - v4 response was null!", true);
  }
};
