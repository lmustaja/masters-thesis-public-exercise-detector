// executed automatically by server-starter.sh -script

import { logi } from "../common/log";

const before_auto_start = () => {
  // Write log to file so auto-start is recognized (from manual start)
  const WRITE_TO_SERVER_LOGS = true;
  logi(
    "- SERVER AUTO-START INITIATED - expecting normal server start next:",
    WRITE_TO_SERVER_LOGS,
  );
};

// executed once on ts-node tasks/before-auto-start.ts call.
before_auto_start();
