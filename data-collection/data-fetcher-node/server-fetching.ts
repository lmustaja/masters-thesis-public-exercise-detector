import fetch, { RequestInit, Response } from "node-fetch";
import { logD, logE, logi, logW } from "./common/log";
import { bright, cyan, green, logBrightRed, yellow } from "./common/colors";
import {
  check_and_refresh_V4_if_needed,
  getV4AccessTokenAuthorization,
  getBasicAuthorizationValue,
  getV3AccessTokenAuthorization,
} from "./server-authentication";
import { validate_date_str } from "./common/validate";
import { jsonRespToData } from "./common/requests";
import { replace_file } from "./common/filehandler";
import { get_env_param } from "./server-update-file";
import { get_ISO_diff_date_from_date_str, get_ISO_today } from "./common/dates";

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
  const file_name = "v4_activities";
  promise_response
    .then(async (res) => {
      _handle_v4_response(res, v4_activity_url, date_str, file_name, true);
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

//curl -X GET https://www.polaraccesslink.com/v4/data/continuous-samples
// ?from=string&to=string&features=heart-rate-samples \
// -H 'Accept: application/json' \
// -H 'Authorization: Bearer {access-token}'
export const send_v4_continuous_samples_get_request = (date_str: string) => {
  logi(
    yellow(
      "- Start of: Sending v4 continuous samples request with date_str -function.. (date_str = " +
        date_str +
        ")",
    ),
    true,
  );
  const isValidDateStr = validate_date_str(date_str);
  if (!isValidDateStr) {
    logE(
      "WARNING: was not valid date_str, not sending v4 request.. date_str = " +
        date_str,
      true,
    );
    return false; // false = no request sent.
  }
  // Parameters valid

  // Request flow:
  const features = "heart-rate-samples"; // string-list
  const v4_url = `/v4/data/continuous-samples?from=${date_str}&to=${date_str}&features=${features}`;
  const promise_response = _send_v4_get(v4_url);
  if (promise_response == null) {
    logE("v4 request get returned null-promise!", true);
    return false; // no request sent!
  }
  const file_name = "v4_continuous-heart-rate";
  promise_response
    .then(async (res) => {
      _handle_v4_response(res, v4_url, date_str, file_name, true);
    })
    .catch((reason) => {
      logE(
        "ERROR - error during fetch for url " + v4_url + " . reason: " + reason,
        true,
      );
    });
  // end of v4 cont-hr request handling..
  return true; // some requests sent.
};

// curl -X GET https://www.polaraccesslink.com/v4/data/ppi-samples
//  ?from=string&to=string&features=samples \
//  -H 'Accept: application/json' \
//  -H 'Authorization: Bearer {access-token}'
export const send_v4_ppi_samples_get_request = (date_str: string) => {
  logi(
    yellow(
      "- Start of: Sending v4 PPI-samples request with date_str -function.. (date_str = " +
        date_str +
        ")",
    ),
    true,
  );
  const isValidDateStr = validate_date_str(date_str);
  if (!isValidDateStr) {
    logE(
      "WARNING: was not valid date_str, not sending v4 request.. date_str = " +
        date_str,
      true,
    );
    return false; // false = no request sent.
  }
  // Parameters valid

  // const prev_date_str = get_ISO_diff_date_from_date_str(date_str, -1);
  const next_date_str = get_ISO_diff_date_from_date_str(date_str, +1);
  // Request flow:
  let file_name = "v4_ppi-samples";
  const USE_DETAILED = true;
  let v4_url = `/v4/data/ppi-samples?from=${date_str}&to=${next_date_str}`;
  if (USE_DETAILED) {
    const features = "samples"; // string-list
    v4_url = `/v4/data/ppi-samples?from=${date_str}&to=${next_date_str}&features=${features}`;
  } else {
    file_name += "_simple";
  }
  // const v4_url = `/v4/data/ppi-samples?from=${date_str}&to=${date_str}`;
  const promise_response = _send_v4_get(v4_url);
  if (promise_response == null) {
    logE("v4 request get returned null-promise!", true);
    return false; // no request sent!
  }
  promise_response
    .then(async (res) => {
      _handle_v4_response(res, v4_url, date_str, file_name, true);
    })
    .catch((reason) => {
      logE(
        "ERROR - error during fetch for url " + v4_url + " . reason: " + reason,
        true,
      );
    });
  // end of v4 ppi-samples request handling..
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
const _handle_v4_response = async (
  res: Response | null,
  v4_url: string,
  date_str: string,
  file_name: string,
  log_it: boolean,
) => {
  logi("Got response from " + v4_url + ". Parsing next..", log_it);
  const respose_status = res?.status ?? -1;
  const status_success = respose_status == 200;
  const status_error = respose_status >= 400;
  const message = `response status: ${respose_status} `;
  if (status_success) {
    logi(bright(green(message)), log_it);
  } else if (status_error) {
    logE(message, log_it);
  } else {
    logi(message, log_it);
  }
  // logD("res.body = " + JSON.stringify(res?.body));
  if (res != null) {
    if (respose_status === 200) {
      const data = await jsonRespToData(res);
      const str_data = JSON.stringify(data);
      if (!(file_name === "v4_ppi-samples")) {
        logD("v4 response data = " + str_data);
      } else {
        logD("no printing for v4 ppi-samples (console overflow)");
      }
      const full_file_name = `${file_name}.json`;
      const filePath = BASE_DATA_PATH + "/" + date_str + "/" + full_file_name;
      replace_file(filePath, str_data, log_it); // Just replacing any existing data file, log_to_file=true
      // TODO: 3 - check if file exists already - (instead of pure replace)
    } else {
      // response status something else
      logE(
        "ERROR: received non-200 response! status was: " +
          String(respose_status),
      );
      const data = await jsonRespToData(res);
      const str_data = JSON.stringify(data);
      logD("v4 response data = " + str_data);
      // logD("Error res.body = " + String(JSON.stringify(res.body)));
    }
  } else {
    logW("WARNING - v4 response was null!", log_it);
  }
};

export const _send_v3_get = async (
  get_url: string,
  log_to_file: boolean = LOG_TO_FILE,
): Promise<Response> => {
  const url: string = "https://www.polaraccesslink.com" + get_url;

  // Validate v3/ request
  if (
    url.includes("polaraccesslink") &&
    (url.includes("/v3/users/") || url.includes("/v3/exercises"))
  ) {
    const v3_access_token_auth = getV3AccessTokenAuthorization();
    if (!v3_access_token_auth) {
      return Promise.reject("- v3 access token missing - no request sent.");
    }
    // Sending the actual request!
    // Define request
    const requestInit: RequestInit = {
      method: "get",
      headers: {
        "Content-Type": "application/xml",
        Accept: "application/json",
        Authorization: `${v3_access_token_auth}`, // with v3 access token
      },
    };
    logi("- SENDING - GET-request to " + get_url, log_to_file);
    const promise_response = fetch(url, requestInit);
    return promise_response;
  } else {
    return Promise.reject("- url was not valid /v3/ url! url =" + url); // else, no request sent, was not valid /v3/ request
  }
};

const _handle_v3_response = async (
  res: Response,
  v3_url: string,
  date_str: string,
  file_name: string,
  log_it: boolean = LOG_TO_FILE,
  override_directory: string = "",
) => {
  logi(cyan("Got v3 response from " + v3_url + ". Parsing next.."), log_it);
  const respose_status = res?.status ?? -1;
  const status_success = respose_status == 200;
  const status_error = respose_status >= 400;
  const message = `response status: ${respose_status} `;
  if (status_success) {
    logi(bright(green(message)), log_it);
  } else if (status_error) {
    logE(message, log_it);
  } else {
    logi(bright(message), log_it);
  }
  if (res != null) {
    const is_success = is_success_status(respose_status);
    const is_json_parseable = respose_status == 200;
    if (is_success && is_json_parseable) {
      let data: Record<string, string> | null = null;
      jsonRespToData(res)
        .then((parsed) => {
          logD(green("json data succesfully parsed.."));
          data = parsed;
        })
        .catch((error_reason) => {
          logE("Error while parsing response data! reason: " + error_reason);
        })
        .finally(() => {
          if (data != null) {
            const directory = override_directory
              ? override_directory
              : date_str;
            logi(
              `saving v3 response to file.. (path: ../${directory}/${file_name})`,
              true,
            );
            // Saving to file only if parse successful
            const str_data = JSON.stringify(data);
            logD("v3 response data = " + str_data);
            const filePath = BASE_DATA_PATH + "/" + directory + "/" + file_name;
            // TODO: - check if file exists already - (instead of pure replace)
            replace_file(filePath, str_data, true); // Just replacing any existing data file, log_to_file=true
          }
        });
    } else if (is_success && respose_status == 204) {
      logW("Response status was 204 (no content) - nothing parsed.");
    } else {
      // response status something else
      logD("res.body = " + JSON.stringify(res?.body));
      logE(
        "ERROR: received non-200 response! status was: " +
          String(respose_status),
      );
    }
  } else {
    logW("WARNING - v3 response was null!", true);
  }
};

export const is_success_status = (sta: number): boolean => {
  if (sta == 200) return true;
  if (sta == 201) return true;
  if (sta == 202) return true;
  if (sta == 203) return true;
  if (sta == 204) return true;
  return false;
};

// # You can also use wget
// curl -X GET https://www.polaraccesslink.com/v3/users/activities/{date} \
//   -H 'Accept: application/json' \
//   -H 'Authorization: Bearer {access-token}'
// steps	query	boolean	false	include steps samples for activity summary.
// activity_zones	query	boolean	false	include activity zones samples for activity summary.
// inactivity_stamps	query	boolean	false	include inactivity stamps for activity summary.
export const get_v3_activity_for_date = (
  date_str: string,
  log_to_file: boolean = LOG_TO_FILE,
) => {
  const v3_url = `/v3/users/activities/${date_str}?steps=true&activity_zones=true&inactivity_stamps=true`;
  const file_name = "activities";
  _send_v3_users_request(v3_url, date_str, file_name, log_to_file);
};

//GET_ENDPOINT="/v3/users/${api_category}/${date}${parameters}"
export const get_v3_sleep_for_date = (
  date_str: string,
  log_to_file: boolean = LOG_TO_FILE,
) => {
  const v3_url = `/v3/users/sleep/${date_str}`;
  const file_name = "sleep";
  _send_v3_users_request(v3_url, date_str, file_name, log_to_file);
};

export const get_v3_nightlyrecharge_for_date = (
  date_str: string,
  log_to_file: boolean = LOG_TO_FILE,
) => {
  const v3_url = `/v3/users/nightly-recharge/${date_str}`;
  const file_name = "nightly-recharge";
  _send_v3_users_request(v3_url, date_str, file_name, log_to_file);
};

export const get_v3_cardioload_for_date = (
  date_str: string,
  log_to_file: boolean = LOG_TO_FILE,
) => {
  const v3_url = `/v3/users/cardio-load/${date_str}`;
  const file_name = "cardio-load";
  _send_v3_users_request(v3_url, date_str, file_name, log_to_file);
};

export const get_v3_continuousheartrate_for_date = (
  date_str: string,
  log_to_file: boolean = LOG_TO_FILE,
) => {
  const v3_url = `/v3/users/continuous-heart-rate/${date_str}`;
  const file_name = "continuous-heart-rate";
  _send_v3_users_request(v3_url, date_str, file_name, log_to_file);
};

export const get_v3_biosensing_skincontacts_for_date = (
  date_str: string,
  log_to_file: boolean = LOG_TO_FILE,
) => {
  const from = date_str;
  const to = date_str;
  const parameters = `?from=${from}&to=${to}`;
  const v3_url = `/v3/users/biosensing/skincontacts${parameters}`;
  const file_name = "biosensing-skincontacts";
  _send_v3_users_request(v3_url, date_str, file_name, log_to_file);
};

export const get_v3_all_exercises = (log_to_file: boolean = LOG_TO_FILE) => {
  const date_str = get_ISO_today();
  const samples = "true";
  const zones = "true";
  const parameters = `?samples=${samples}&zones=${zones}`;
  const v3_url = `/v3/exercises${parameters}`;
  const file_name = `exercises-${date_str}`;
  _send_v3_users_request(v3_url, date_str, file_name, log_to_file, "all");
};

const _send_v3_users_request = (
  v3_url: string,
  date_str: string,
  filename: string,
  log_to_file: boolean = LOG_TO_FILE,
  override_directory: string = "",
) => {
  // validate input date
  const is_valid_date = validate_date_str(date_str);
  if (is_valid_date) {
    // send v3 request
    _send_v3_get(v3_url, log_to_file).then(
      (resp: Response) => {
        // Got response -> handle it in common handler:
        _handle_v3_response(
          resp,
          v3_url,
          date_str,
          `${filename}.json`,
          log_to_file,
          override_directory,
        );
      },
      (reject_reason: string) => {
        logE(
          `ERROR: ${v3_url} fetch for date ` +
            date_str +
            " failed! reason = " +
            reject_reason,
          log_to_file,
        );
      },
    );
  } else {
    logE("Given date_str was not valid! was: " + date_str, log_to_file);
  }
};

export const _register_v3_user = async (
  user_id: string,
  log_to_file: boolean = LOG_TO_FILE,
) => {
  const url: string = "https://www.polaraccesslink.com/v3/users";
  // Validate v3/ request
  const v3_access_token_auth = getV3AccessTokenAuthorization();
  if (!v3_access_token_auth) {
    logD("- v3 access token missing - no request sent.");
    // return Promise.reject("- v3 access token missing - no request sent.");
  }
  // Sending the actual request!
  // Define request
  const body = {
    "member-id": `${user_id}`,
  };
  const requestInit: RequestInit = {
    method: "post", // NOTE: POST-REQUEST FOR USERS register
    body: JSON.stringify(body),
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `${v3_access_token_auth}`, // with v3 access token
    },
  };
  logD("- requestInit: " + JSON.stringify(requestInit));
  logi("- SENDING - POST-request to /v3/users..", log_to_file);
  const promise_response = await fetch(url, requestInit);
  if (promise_response != null) {
    logD("promise_response.body = " + JSON.stringify(promise_response.body));
    _handle_v3_response(
      promise_response,
      "/v3/users",
      "2026-05-12",
      "test_file",
      true,
    );
  }
};
