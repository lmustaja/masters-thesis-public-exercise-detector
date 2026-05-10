import test, { after, describe } from "node:test";
import { LogFailure, logi, logSuccess } from "../common/log";
import { update_one_test_summary } from "./_suite-tools";
import { fail } from "assert";
import { bright, green, strip_away_formatting } from "../common/colors";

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
    //
    // check_and_fetch_previous_v4_activities(); // WARNING! SENDS REAL REQUEST IF NOT COMMENTED OUT!
    // console.log("timestamp str = ", str);
    // myAssert(
    //   str === "2026-05-09T17:24:03.061Z",
    //   "timestamp should format correctly!",
    // );
    myAssert(true, "");
  });

  test("formatting removal works", () => {
    const bright_green_text = bright(green("text"));
    const stripped_text = strip_away_formatting(bright_green_text);
    console.log("bright_green_text = ", bright_green_text);
    myAssert(
      bright_green_text === "[1m[32mtext[0m[0m",
      "pre-assert - text should bright-green formatting!",
    );
    myAssert(
      stripped_text === "text",
      "cleaned text should have no formatting!",
    );
  });
});
