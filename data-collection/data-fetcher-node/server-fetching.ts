import fetch, { RequestInit } from "node-fetch";
import { logi } from "./common/log";
import { bright, yellow } from "./common/colors";

//

//
export type OnFinallyCallback = () => void;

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
