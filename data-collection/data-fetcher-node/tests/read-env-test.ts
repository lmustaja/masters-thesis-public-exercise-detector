// Test for reading from env file

import { fail } from "assert";
import {
  get_current_log_level,
  LOG_INFOS,
  LogFailure,
  logSuccess,
  override_log_level,
} from "../common/log";
import { get_env_param, update_env_param } from "../server-update-file";
import { update_one_test_summary } from "./_suite-tools";

const logLevelBeforeTests = get_current_log_level();
// set before tests to lower - (we dont want to see debug logs)
override_log_level(LOG_INFOS);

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

// first fetch existing known variable
const test1_value = get_env_param("TEST_PARAM");
myAssert(test1_value === "test123", "TEST_PARAM should be test123!");

// just call update env param
const saved = update_env_param("TEST_UPDATE", "123");
myAssert(saved === true, "updating TEST_UPDATE param should return true!");
// then read the written param
const saved2 = update_env_param("TEST_UPDATE", "1234");
myAssert(saved2 === true, "updating TEST_UPDATE param should return true!");
// finally just read the udpated param
const updated_param = get_env_param("TEST_UPDATE");
myAssert(
  updated_param === "1234",
  "TEST_UPDATE param should have value 1234 !! was=" + updated_param,
);

// return log-level
override_log_level(logLevelBeforeTests);
// finally, report successful / total counts
update_one_test_summary(assertions_succesful, assertions_run, "read-env-test");
