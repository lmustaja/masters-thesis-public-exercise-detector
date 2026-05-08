import { exec } from "node:child_process";

exec("eslint", (err, stdout) => {
  console.log("running exec eslint...");
  if (err) {
    return console.error(err.message);
  }

  console.log("eslint done!");
});
