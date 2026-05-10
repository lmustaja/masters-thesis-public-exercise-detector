// NOTE: This is run ALWAYS before even running `npm start` to start the server!
// - useful for setting .env variables or pre-logging
// or what ever is wanted before node-process starts

import { exec } from "node:child_process";
import { get_env_param, update_env_param } from "../server-update-file";
import { logD, logE, logi } from "../common/log";
import { cyan } from "../common/colors";
import { delay_ms } from "../common/timers";

const _on_before_server_start = async () => {
  // get current commit-hash
  const data_collection_root = get_env_param("V3_SCRIPTS_PATH");
  exec(
    `cd ${data_collection_root} && git rev-parse --short HEAD`,
    (err, stdout, stderr) => {
      if (err) {
        // node couldn't execute the command
        logE(
          "ERROR: Error executing command before server-start! Error: " +
            JSON.stringify(err),
        );
        return;
      }
      // no-errors, print outcome
      logD("stdout: " + stdout + ", length = " + stdout.length);
      // Update found sha to string
      const trimmed = stdout.trim();
      if (trimmed.length == 7) {
        const short_sha = `${trimmed}`;
        logD(
          "Updating CURRENT_SHA " +
            short_sha +
            ` (len=${trimmed.length})` +
            " to .env...",
        );
        update_env_param("CURRENT_SHA", short_sha);
      }
      if (stderr) {
        logD("stderr: " + stderr);
      }
    },
  );

  // wait for 2 secs - to ensure commit hash gets written before start
  logi(cyan("- waiting for a while.."));
  await delay_ms(2000);

  logi(cyan("- END of before server-start task."));
};

// run&& ts-node tasks/before-server-start.ts && node build/index.js
_on_before_server_start();
