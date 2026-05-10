import test, { after, describe } from "node:test";
import { LogFailure, logSuccess } from "../common/log";
import { update_one_test_summary } from "./_suite-tools";
import { fail } from "assert";
import {
  get_ISO_today,
  get_ISO_yesterday,
  getTimestamp,
} from "../common/dates";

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

describe("dates.ts tests", () => {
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

  test("gets ISO today date_str in correct format", () => {
    const TEST_NOW = 1778347443061; // 20:24 2026-05-09
    const str = get_ISO_today(TEST_NOW);
    console.log("iso date = ", str);
    myAssert(str === "2026-05-09", "ISO date_str should format correctly!");
  });
  test("gets ISO YESTEDAY date_str in correct format", () => {
    const TEST_NOW = 1778347443061; // 20:24 2026-05-09
    const str_yesterday = get_ISO_yesterday(TEST_NOW);
    console.log("iso date (yesterday) = ", str_yesterday);
    myAssert(
      str_yesterday === "2026-05-08",
      "ISO date_str should format correctly and be YESTERDAY!",
    );
  });
  test("gets ISO YESTEDAY date_str - when yesterday was in previous MONTH", () => {
    const TEST_NOW = 1777637403061; // 2026-05-01T12:10:03.061Z
    const str_yesterday = get_ISO_yesterday(TEST_NOW);
    console.log("iso date (yesterday) = ", str_yesterday);
    console.log("full timestamp (TEST_NOW) = ", getTimestamp(TEST_NOW));
    myAssert(
      str_yesterday === "2026-04-30",
      "ISO date_str should format correctly and be 30th of April!",
    );
  });
});
