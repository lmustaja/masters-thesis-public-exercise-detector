import { Server } from "node:http";
import { bright, cyan, red } from "./common/colors";
import { server_initialize, ServerCreatorCallback } from "./server-initialize";
import { Errors, ErrorValue } from "./types";
import { server_main } from "./server-main";
import { logE, logi, logW } from "./common/log";

// index.ts for data-fetcher

// ---------------------------
// HELPERS AND CONSTANTS
// ---------------------------
const putError = (key: string, val: ErrorValue) => {
  if (Object.hasOwn(errors, key)) {
    logW(
      "WARNING - Errors already has existing key " +
        key +
        ".. OVERRIDING OTHER ERROR WITH NEW VALUE",
    );
  }
  errors[key] = val;
};
const getErrorCount = () => Object.keys(errors).length;

// ---------------------------
// FIRST LOGS - Variable initialization
// ---------------------------
logi(cyan("\n- Starting data-fetcher... running index.js"));

// initialize variables (before initialize)
const errors: Errors = {};
let server: Server | null = null;
// ---------------------------
// INITIALIZER
// ---------------------------
const initialize = () => {
  // initializing data-fetcher and its components
  logi(cyan("\n- initializing data-fetcher..."));
  // run the server initialization
  const createdCallback: ServerCreatorCallback = (initedServer: Server) => {
    server = initedServer;
  };
  const initializationErrors: Errors = server_initialize(createdCallback);
  // if errors, combine to index.errors
  for (const key of Object.keys(initializationErrors)) {
    const val = initializationErrors[key];
    putError(key, val);
  }
  logi(bright(cyan("\n- data-fetcher initialized.")));
};

// ---------------------------
// MAIN server starter
// ---------------------------
const main = () => {
  // running logic, any loops or listeners here
  logi(bright(cyan("\n- running main() for starting data-fetcher-server...")));
  if (server != null && getErrorCount() <= 0) {
    server_main(server);
  }
  // logD(cyan("\n- exiting data-fetcher main()..."));
};

// run the actual functions when script is run
initialize();
if (getErrorCount() <= 0) {
  main();
} else {
  logW("WARNING! - errors during initialization! - skipping main()..");
}
// keeping main() as the last entry-point from here.
