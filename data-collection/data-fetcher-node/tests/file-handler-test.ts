import {
  append_to_file,
  create_file_if_not_existing,
  is_file_existing,
} from "../common/filehandler";
import { LogFailure, logSuccess, logW } from "../common/log";
import * as fs from "fs";

let assertions_run = 0;
let assertions_succesful = 0;
const myAssert = (condition: boolean, name?: string) => {
  assertions_run += 1;
  if (condition) {
    assertions_succesful += 1;
    logSuccess("TEST PASS" + name ? " - " + name : "");
  } else {
    LogFailure("--TEST FAIL!! " + name ? " - " + name : "");
  }
};

// first - Read existing file
const file_exists_1 = is_file_existing(".env");
myAssert(file_exists_1 == true, ".env file should exist!");
// second - Read non-existing file
const file_exists_2 = is_file_existing("some-random-non-existing-file-123");
myAssert(file_exists_2 == false, "random file should NOT exist!");
// third, creates file in given path
// first - checking if it exists already
const TEST_FILE_PATH_1 = "tests/test-folder/testfile.log";
const exists = is_file_existing(TEST_FILE_PATH_1);
if (exists) {
  logW(
    "test file already exists in path " +
      TEST_FILE_PATH_1 +
      ". removing before actual test",
  );
  fs.rmSync(TEST_FILE_PATH_1);
}
const success = create_file_if_not_existing(TEST_FILE_PATH_1);
myAssert(success == true, "should succesfully create new file");
// FOURTH - append to file
const success2 = append_to_file(
  TEST_FILE_PATH_1,
  "12345678 - [INFO] - Test log\n",
);
myAssert(
  success2 === true,
  "Appending to file function should be successful! (see errors)",
);
const content = fs.readFileSync(TEST_FILE_PATH_1, { encoding: "utf-8" });
myAssert(
  content === "12345678 - [INFO] - Test log\n",
  "Appended file should have exact same content!",
);
// FIFTH - append to same file again
const success3 = append_to_file(
  TEST_FILE_PATH_1,
  "99999999 - [DEBG] - some other log\n",
);
myAssert(
  success3 === true,
  "Appending to SAME file - function should be successful! (see errors)",
);
const content2 = fs.readFileSync(TEST_FILE_PATH_1, { encoding: "utf-8" });
myAssert(
  content2 ===
    "12345678 - [INFO] - Test log\n99999999 - [DEBG] - some other log\n",
  "Appended file should have old and appended content!",
);

//

// _------------------------------------
// finally, report successful / total counts
if (assertions_run > assertions_succesful) {
  LogFailure("\nTEST FAILURES:");
  LogFailure(` tests passed ${assertions_succesful}/${assertions_run}`);
} else {
  logSuccess(
    `\nSUCCESS! - tests passed ${assertions_succesful}/${assertions_run}`,
  );
}
