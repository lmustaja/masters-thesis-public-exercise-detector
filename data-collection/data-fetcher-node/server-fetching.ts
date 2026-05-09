import fetch, { RequestInit, Response } from "node-fetch";
import { logD, logE, logi } from "./common/log";
import { bright, logBrightRed, yellow } from "./common/colors";
import { getAuthorizationValue } from "./server-authentication";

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
    `auth: (partial)<..${getAuthorizationValue().substring(5, 15)}..>`,
  ); // this is ok, not saved to logs
  // logBrightRed(`code: ${params.get("code")}`);

  const requestInit: RequestInit = {
    method: "post",
    body: params,
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `${getAuthorizationValue()}`,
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
