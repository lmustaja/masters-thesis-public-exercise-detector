import test, { after, describe } from "node:test";
import { LogFailure, logSuccess } from "../common/log";
import { update_one_test_summary } from "./_suite-tools";
import { fail } from "assert";
import { check_and_fetch_previous_v4_activities } from "../server-tasks";

let assertions_run = 0;
let assertions_succesful = 0;
const myAssert = (condition: boolean, name?: string) => {
  assertions_run += 1;
  if (condition) {
    assertions_succesful += 1;
    logSuccess("TEST PASS" + name ? " - " + name : "");
  } else {
    LogFailure("--TEST FAIL!! " + name ? " - " + name : "");
    fail(name);
  }
};

describe("zz_temp_test.ts tests", () => {
  after(() => {
    // finally, report successful / total counts
    update_one_test_summary(assertions_succesful, assertions_run, "log-test");
  });

  test("check_and_fetch_previous_v4_activities", () => {
    // const TEST_NOW = 1778347443061; // 20:24 2026-05-09
    // const str = getTimestamp(TEST_NOW);
    // check_and_fetch_previous_v4_activities();
    // console.log("timestamp str = ", str);
    // myAssert(
    //   str === "2026-05-09T17:24:03.061Z",
    //   "timestamp should format correctly!",
    // );
  });
});
