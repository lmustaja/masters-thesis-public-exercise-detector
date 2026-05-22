import test, { after, describe } from "node:test";
import { update_one_test_summary } from "./_suite-tools";
import { fail } from "assert";
import { LogFailure, logSuccess } from "../common/log";
import { validate_date_str } from "../common/validate";

let assertions_run = 0;
let assertions_succesful = 0;
const myAssert = (condition: boolean, name?: string) => {
  assertions_run += 1;
  if (condition) {
    assertions_succesful += 1;
    logSuccess("TEST PASS" + name ? " - " + name : "");
  } else {
    LogFailure("--TEST FAIL!! " + name ? " - " + name : "");
    fail();
  }
};

describe("validate.ts tests", () => {
  after(() => {
    // finally, report successful / total counts
    update_one_test_summary(
      assertions_succesful,
      assertions_run,
      "validate-test",
    );
  });

  //
  // happy cases
  test("validates date_str when it is right", () => {
    const date_str = "2026-05-05";
    const valid = validate_date_str(date_str);
    myAssert(valid === true, "Should be PERFECTLY VALID date_str!");
  });
  test("validates date_str when it is right", () => {
    const date_str = "2026-05-05";
    const valid = validate_date_str(date_str);
    myAssert(valid === true, "Should be PERFECTLY VALID date_str!");
  });

  //
  // invalid cases
  test("detects invalid date_str length", () => {
    const date_str = "20260-05-05";
    const valid = validate_date_str(date_str);
    myAssert(valid === false, "Should be invalid date_str!");
  });
  test("detects invalid date_str third dash", () => {
    const date_str = "2026-05-5-";
    const valid = validate_date_str(date_str);
    myAssert(valid === false, "Should be invalid date_str!");
  });
  test("detects invalid date_str second dash is underscore", () => {
    const date_str = "2026-05_05";
    const valid = validate_date_str(date_str);
    myAssert(valid === false, "Should be invalid date_str!");
  });
  test("detects invalid date_str first dash is underscore", () => {
    const date_str = "2026_05-05";
    const valid = validate_date_str(date_str);
    myAssert(valid === false, "Should be invalid date_str!");
  });
  // valid year, month, date
  test("detects invalid date_str YEAR", () => {
    const date_str = "2030-01-29"; // for now, only to 2029
    const valid = validate_date_str(date_str);
    myAssert(valid === false, "Should be invalid date_str!");
  });
  test("detects invalid date_str MONTH", () => {
    const date_str = "2029-00-24"; // months start at 01
    const valid = validate_date_str(date_str);
    myAssert(valid === false, "Should be invalid date_str!");
  });
  test("detects invalid date_str MONTH (13)", () => {
    const date_str = "2026-13-24"; // last month is 12
    const valid = validate_date_str(date_str);
    myAssert(valid === false, "Should be invalid date_str!");
  });
  test("detects invalid date_str DATE - 32", () => {
    const date_str = "2026-05-32"; // last month is 12
    const valid = validate_date_str(date_str);
    myAssert(valid === false, "Should be invalid date_str!");
  });
  test("detects invalid date_str DATE - 00", () => {
    const date_str = "2026-05-00"; // last month is 12
    const valid = validate_date_str(date_str);
    myAssert(valid === false, "Should be invalid date_str!");
  });
  test("detects invalid date_str DATE - 1a", () => {
    const date_str = "2026-05-1a"; // last month is 12
    const valid = validate_date_str(date_str);
    myAssert(valid === false, "Should be invalid date_str!");
  });
});
