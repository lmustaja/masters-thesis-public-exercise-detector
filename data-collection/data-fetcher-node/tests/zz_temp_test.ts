import test, { after, describe } from "node:test";
import { LogFailure, logSuccess } from "../common/log";
import { update_one_test_summary } from "./_suite-tools";
import { fail } from "assert";
import {
  bright,
  green,
  LogBrightCyan,
  red,
  strip_away_formatting,
} from "../common/colors";
import {
  check_and_list_missing_v4_data,
  count_fetches,
  days_str_to_arr,
  filter_out_empties,
  get_last_30_iso_dates,
} from "../server-tasks";
import { get_ISO_diff_date_from_date_str } from "../common/dates";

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

  test("Array compare should work as expected", () => {
    const arr1 = ["test", "test2"];
    const arr2 = ["test", "test2"];
    const arr3 = ["test"];
    const arr4 = ["test", "test2", "test3"];
    const arr5 = ["test", "test"];
    myAssert(array_compare(arr1, arr2) == true, "Array compare 1");
    myAssert(array_compare(arr1, arr3) == false, "Array compare 2");
    myAssert(array_compare(arr1, arr4) == false, "Array compare 3");
    myAssert(array_compare(arr1, arr5) == false, "Array compare 4");
    myAssert(array_compare(arr4, arr5) == false, "Array compare 5");
    myAssert(array_compare(arr4, arr4) == true, "Array compare 6");
  });

  test("days_str_to_arr should parse day_strs to array correctly!", () => {
    const days_str = "2026-04-20,2026-04-21";
    const expected = ["2026-04-20", "2026-04-21"];
    const actual = days_str_to_arr(days_str);
    myAssert(
      array_compare(expected, actual),
      `days_str_to_arr should correctly parse the days to array! expected: ${expected} and actual: ${actual}`,
    );
  });

  test("days_str_to_arr should parse day_strs to array correctly, even when there leading comma!", () => {
    const days_str = "2026-04-20,2026-04-21,";
    const expected = ["2026-04-20", "2026-04-21"];
    const actual = days_str_to_arr(days_str);
    myAssert(
      array_compare(expected, actual),
      `days_str_to_arr should correctly parse the days to array! expected: ${expected} and actual: ${actual}`,
    );
  });

  test("days_str_to_arr should parse day_strs to array correctly, when some days have errors!!", () => {
    const days_str = "2026-04-20,2026-05-1,2026-05-02";
    const expected = ["2026-04-20", "2026-05-02"];
    const actual = days_str_to_arr(days_str);
    myAssert(
      array_compare(expected, actual),
      `days_str_to_arr should correctly parse the days to array! expected: ${expected} and actual: ${actual}`,
    );
  });

  test("filtering out old sleep days should work", () => {
    const test_fetch_map = {
      activity: ["2026-04-23", "2026-04-24"],
      sleep: ["2026-04-23", "2026-04-24", "2026-04-25"],
      "nightly-recharge": ["2026-04-23", "2026-04-24", "2026-04-25"],
    };
    const expected = {
      activity: ["2026-04-23", "2026-04-24"],
      sleep: ["2026-04-24", "2026-04-25"],
      "nightly-recharge": ["2026-04-24", "2026-04-25"],
    };
    const count_before_filter = count_fetches(test_fetch_map);
    const filtered = filter_out_empties(test_fetch_map, false);
    const expected_acts = expected["activity"];
    const expected_sleep = expected["sleep"];
    const expected_nr = expected["nightly-recharge"];
    const filtered_acts = filtered["activity"];
    const filtered_sleep = filtered["sleep"];
    const filtered_nr = filtered["nightly-recharge"];
    const count_after_filter = count_fetches(filtered);
    myAssert(
      array_compare(expected_acts, filtered_acts),
      `filtered map should have expected ACTIVITY array! expected: ${JSON.stringify(expected_acts)} and actual: ${JSON.stringify(filtered_acts)}`,
    );
    myAssert(
      array_compare(expected_sleep, filtered_sleep),
      `filtered map should have expected SLEEP array! expected: ${JSON.stringify(expected_sleep)} and actual: ${JSON.stringify(filtered_sleep)}`,
    );
    myAssert(
      array_compare(expected_nr, filtered_nr),
      `filtered map should have expected NIGHTLY-RECHARGE array! expected: ${JSON.stringify(expected_nr)} and actual: ${JSON.stringify(filtered_nr)}`,
    );
    myAssert(
      count_before_filter === 8,
      "The fetch count BEFORE should be correct! expected: 8, Was:" +
        String(count_before_filter),
    );
    myAssert(
      count_after_filter === 6,
      "The fetch count AFTER should be correct! expected: 6, Was: " +
        String(count_after_filter),
    );
  });

  // test("filtering out empty days from fetch_map should work", () => {
  //   const days_str = "2026-04-20,2026-05-1,2026-05-02";
  //   const expected = ["2026-04-20", "2026-05-02"];
  //   const actual = days_str_to_arr(days_str);
  //   myAssert(
  //     array_compare(expected, actual),
  //     `days_str_to_arr should correctly parse the days to array! expected: ${expected} and actual: ${actual}`,
  //   );
  // });

  test("picking earlier day from given date_str should work", () => {
    const date_str = "2026-06-06";
    // Act
    const result = get_ISO_diff_date_from_date_str(date_str, -1);
    // assert
    const expected = "2026-06-05";
    myAssert(result == expected, "Should be -1 day from date_str!");
  });
});

const array_compare = <S>(arr1: Array<S>, arr2: Array<S>) => {
  // compare length
  if (arr1.length != arr2.length) {
    return false;
  }
  // items compare
  for (let i = 0; i < arr1.length; i++) {
    const item1 = arr1[i];
    const item2 = arr2[i];
    if (item1 !== item2) {
      console.log(
        bright(
          red(
            "ERROR: Array compare: items werent the same!, items= " +
              JSON.stringify([item1, item2]),
          ),
        ),
      );
      return false;
    }
  }

  return true;
};
