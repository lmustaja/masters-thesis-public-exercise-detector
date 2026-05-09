import { LogFailure, logSuccess } from "../common/log";
import { get_suite_summary, TestSuiteSummary } from "./_suite-tools";

export const print_tests_summary = () => {
  const results: TestSuiteSummary = get_suite_summary();
  if (results.all_ok) {
    logSuccess("TEST-SUITE END - ALL TESTS PASS!");
  } else {
    LogFailure("TEST FAILURES: ");
    if (results.tests.failed > 0) {
      LogFailure(
        `Failed test files: - ${results.tests.failed} failed - (see results above)`,
      );
    }
    if (results.units.failed > 0) {
      LogFailure(
        `Failed unit-tests: - ${results.units.failed} total failed unit-tests! (see results above)`,
      );
    }
  }
};
