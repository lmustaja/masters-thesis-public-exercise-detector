import test, { after, describe } from "node:test";
import {
  get_logfile_path,
  getTimestamp,
  LogFailure,
  logSuccess,
} from "../common/log";
import { update_one_test_summary } from "./_suite-tools";
import assert from "assert";

let assertions_run = 0;
let assertions_succesful = 0;
const myAssert = (condition: boolean, name?: string) => {
  assertions_run += 1;
  if (condition) {
    assertions_succesful += 1;
    logSuccess("TEST PASS" + name ? " - " + name : "");
  } else {
    LogFailure("--TEST FAIL!! " + name ? " - " + name : "");
    assert.ok(false);
  }
};

describe("log.ts tests", () => {
  after(() => {
    // finally, report successful / total counts
    update_one_test_summary(assertions_succesful, assertions_run, "log-test");
  });

  test("formats timestamp correctly", () => {
    const TEST_NOW = 1778347443061; // 20:24 2026-05-09
    const str = getTimestamp(TEST_NOW);

    console.log("timestamp str = ", str);
    myAssert(
      str === "2026-05-09T17:24:03.061Z",
      "timestamp should format correctly!",
    );
  });

  test("formats log-file path correctly", () => {
    const TEST_NOW = 1778347443061; // 20:24 2026-05-09
    const logfilepath = get_logfile_path(TEST_NOW);

    console.log("logfilepath = ", logfilepath);
    myAssert(
      logfilepath === "server/logs/2026-05-09.log",
      "timestamp should format correctly!",
    );
  });
});
