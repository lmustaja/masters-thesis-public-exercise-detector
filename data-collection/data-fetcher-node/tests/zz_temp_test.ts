import test, { after, describe } from "node:test";
import { LogFailure, logSuccess } from "../common/log";
import { update_one_test_summary } from "./_suite-tools";
import { fail } from "assert";
import {
  bright,
  green,
  LogBrightCyan,
  strip_away_formatting,
} from "../common/colors";
import {
  check_and_list_missing_v4_data,
  get_last_30_iso_dates,
} from "../server-tasks";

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

  test("last 30 days should be correct ", () => {
    const TEST_NOW = 1778347443061; // 20:24 2026-05-09
    const last_30_iso_dates = get_last_30_iso_dates(TEST_NOW);

    const first = last_30_iso_dates[0];
    myAssert(
      first == "2026-05-08",
      "first last 30 days iso-date should be 2026-05-08",
    );
    const last = last_30_iso_dates[last_30_iso_dates.length - 1];
    myAssert(
      last === "2026-04-10",
      "the last of last 30 days iso-date should be 2026-04-10, was: " + last,
    );
    const second = last_30_iso_dates[1];
    myAssert(
      second == "2026-05-07",
      "second last 30 days iso-date should be 2026-05-07",
    );
    const eighth = last_30_iso_dates[7];
    myAssert(
      eighth == "2026-05-01",
      "second last 30 days iso-date should be 2026-05-01",
    );
    const nineth = last_30_iso_dates[8];
    myAssert(
      nineth == "2026-04-30",
      "second last 30 days iso-date should be 2026-04-30",
    );
    const tenth = last_30_iso_dates[9];
    myAssert(
      tenth == "2026-04-29",
      "second last 30 days iso-date should be 2026-04-29",
    );
  });

  test("there should not be any missing v4 activities data ", () => {
    const missing_v4_data = check_and_list_missing_v4_data();
    LogBrightCyan("missing_v4_data = " + JSON.stringify(missing_v4_data));
    myAssert(
      missing_v4_data.length === 0,
      "There should not be any missing v4 activities data, was: " +
        JSON.stringify(missing_v4_data),
    );
  });
});
