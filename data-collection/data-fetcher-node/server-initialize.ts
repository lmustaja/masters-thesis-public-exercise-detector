import { logE } from "./common/log";
import { Errors } from "./types";

import { createServer, Server } from "node:http";

export type ServerCreatorCallback = (createdServer: Server) => void;

// just 1 function - return errors (as value of Errors (s))
export const server_initialize = (
  onServerCreatedCallback: ServerCreatorCallback,
): Errors => {
  const initializationErrors: Errors = {};
  let server: Server;
  try {
    server = createServer();
  } catch (serv_err) {
    initializationErrors["initialization"] = {
      Fail1: `error creating server: ${serv_err}`,
    };
    logE("ERROR: could not create server - err: " + serv_err, true);
    return initializationErrors; // early exit
  }
  // Server created
  // finally, call creator-callback to pass back the server
  onServerCreatedCallback(server);

  // logBrightRed("TESTING - adding error to init-errors.");
  // initializationErrors["server"] = { Fail1: "failure to start the server!" };
  // logBrightRed("TESTING - server_initialize finished.");
  return initializationErrors;
};
