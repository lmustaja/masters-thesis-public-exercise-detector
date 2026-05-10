import { fail, ok } from "assert";
import { LogBrightCyan } from "../common/colors";
import { LogFailure, logSuccess } from "../common/log";

let tests_count: number = 0;
let failed_tests: number = 0;
let success_tests: number = 0;
let failed: number = 0;
// let skipped: number = 0;
let passed: number = 0;
let total: number = 0;

export const initialize_suite = () => {
  LogBrightCyan("Initializing test-suite - zeroing variables..");
  tests_count = 0;
  failed_tests = 0;
  success_tests = 0;
  failed = 0;
  // skipped = 0;
  passed = 0;
  total = 0;
};

export const update_one_test_summary = (
  succesful: number,
  tests_total: number,
  test_name?: string,
) => {
  tests_count += 1;
  passed += succesful;
  total += tests_total;
  if (succesful === tests_total) {
    logSuccess(
      `SUCCESS! ${test_name ?? ""} - tests passed ${succesful}/${tests_total}`,
    );
    success_tests += 1;
    ok(test_name);
  } else {
    LogFailure("\nTEST FAILURES:");
    LogFailure(
      `FAILURE! ${test_name ?? ""} - tests passed ${succesful}/${tests_total}`,
    );
    fail("TEST FAILED: -'" + test_name + "'-");
    failed_tests += 1;
  }
};

export type TestSuiteSummary = {
  all_ok: boolean;
  tests: {
    passed: number;
    failed: number;
    total: number;
  };
  units: {
    passed: number;
    failed: number;
    total: number;
    skipped?: number;
  };
};
export const get_suite_summary = (): TestSuiteSummary => {
  let all_ok = false;
  if (success_tests == tests_count) {
    if (passed == total) {
      all_ok = true;
    }
  }
  return {
    all_ok: all_ok,
    tests: {
      passed: success_tests,
      failed: failed_tests,
      total: tests_count,
    },
    units: {
      passed: passed,
      failed: failed,
      total: total,
    },
  };
};
