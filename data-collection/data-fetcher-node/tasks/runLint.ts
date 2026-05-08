import { exec } from "node:child_process";
import { logYellow } from "../common/colors";

try {
  exec("npm config set color always");
  // run pure eslint with npm defined run script - most sufficient
  exec('npm run pure_eslint --color "always"', (err, stdout, stderr) => {
    // console.log("running exec eslint...");
    let unusedvariable = 2;
    logYellow("running exec eslint...");
    if (err) {
      console.log("some err in running eslint:");
      let combined_error_and_stdout = `${err.message}\n ${stdout}`;
      return console.error(combined_error_and_stdout);
    }
    if (stderr) {
      console.log("stderr: ", stderr);
    }
    console.log("printing eslint stdout:");
    // console.log("err: ", err);
    // console.log("stderr: ", stderr);
    console.log(stdout);

    console.log("eslint done!");
  });
} catch (err) {
  console.error(`ERROR: error during lint: ${err}`);
}
