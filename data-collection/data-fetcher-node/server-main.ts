import { IncomingHttpHeaders, IncomingMessage, Server } from "node:http";
import { bright, cyan, logBrightyellow, yellow } from "./common/colors";
import { logE, logi, logW } from "./common/log";
import { fetch_test_1, send_v4_activity_get_request } from "./server-fetching";
import {
  getPartialV4RefreshToken,
  onV4AuthCallback,
  sendV4TokenRefreshRequest,
} from "./server-authentication";
import { get_ISO_yesterday } from "./common/dates";
import { check_and_fetch_previous_v4_activities } from "./server-tasks";
import { get_env_param } from "./server-update-file";

// --------------------------
// CONSTANTS AND TYPES
// --------------------------
// types
type Endpoints = {
  [key: string]: string;
};
// constants
const SERVER_PORT = 8081;
const BASE_URL = `http://localhost:${SERVER_PORT}`;
// ENDPOINTS AND THEIR DEFINITIONS
const AUTH_CALLBACK_URL = "/authcode"; // not visible endpoint
const EP = {
  HELLO: "/hello",
  SHUTDOWN: "/shutdown",
  TESTFETCH: "/testfetch",
  REFRESH: "/refresh_v4_token",
};

const ENDPOINTS: Endpoints = {
  "/hello": `${BASE_URL}${EP.HELLO} - for quick test response - check if server is up`,
  "/shutdown": `${BASE_URL}${EP.SHUTDOWN} - for shutting down the server - to kill hanging server`,
  "/testfetch": `${BASE_URL}${EP.TESTFETCH} - test POST to /upload - (ensure mintty is up)`,
  "/refresh_v4_token": `${BASE_URL}${EP.REFRESH} - refreshes authentication tokens`,
};

// --------------------------
// HELPERS
// --------------------------
const getEndpointDefs = () => {
  const keys = Object.keys(ENDPOINTS);
  let str = "";
  for (const endpoint of keys) {
    const definition = ENDPOINTS[endpoint];
    str += ` ${endpoint} - ${definition}\n`;
  }
  return str;
};

const CURRENT_COMMIT_SHA = "CURRENT_SHA";
// server main functionality
export const server_main = async (server: Server) => {
  logBrightyellow("SERVER-main started");
  const cached_commit_sha = get_env_param(CURRENT_COMMIT_SHA);
  logi("- Server started - commit_sha: " + cached_commit_sha, true);
  let exit_code = 0; // inited as - no failure

  // Start regular interval task to log when server is up
  const minutes = 10;
  const five_minutes_as_ms = 1000 * 60 * minutes;
  const interval = five_minutes_as_ms;

  const standbyInterval = setInterval(() => {
    // const now = Date.now(); // uncomment to limit interval max time
    logi(
      cyan(
        `- standby - (${minutes} minute interval) commit_sha:${cached_commit_sha}`,
      ),
      true,
    ); // for now - lets keep logging standby always
    // if (now - startTime > 1000) break; // to limit max time
    // Initiate any check-tasks, which can safely be run in 10min interval
    check_and_fetch_previous_v4_activities(); // - SAFE - only fetches if missing.
  }, interval);

  const shutdown_server = (reason_str: string) => {
    logW("Shutting down server, reason: " + reason_str, true);
    clearInterval(standbyInterval);
    server.closeAllConnections();
    server.close();
  };

  server.on("request", async (request: IncomingMessage, res) => {
    const requrl: string = request?.url?.toString() ?? "";
    const headers: IncomingHttpHeaders = request?.headers;
    const user_agent = headers?.["user-agent"] ?? "<unknown>";
    const host = headers?.host ?? "<unknown>";
    const origin = headers?.origin ?? "<unknown>";
    logi("Received request url: " + requrl, true);
    logi("Received request host: " + host, true);
    logi("Received request origin: " + origin, true);
    logi("Received request user-agent: " + user_agent, true);
    if (origin === null || origin === "<unknown>") {
      logW(
        "WARNING - request from unknown origin detected! - preventing answers.",
        true,
      );
      return; // don't anser to unknown origin requests!
    }
    // TODO: resolve - now just blocking all
    return; // not answering to any requests (not actually needed.)

    const definedEndpoints = Object.keys(ENDPOINTS);
    if (definedEndpoints.includes(requrl)) {
      res.writeHead(200, { "Content-Type": "application/json" });
      if (requrl === EP.HELLO) {
        res.end("Hello there!");
      } else if (requrl === EP.SHUTDOWN) {
        res.end("Ok. Shutting server down..");
        shutdown_server(EP.SHUTDOWN + " -request");
      } else if (requrl === EP.TESTFETCH) {
        res.end("Ok. Sending POST request...");
        fetch_test_1();
      } else if (requrl === EP.REFRESH) {
        const successPromise = sendV4TokenRefreshRequest();
        successPromise.then(
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          (_success) => {
            res.end(
              "Token refresh succesful! new token: " +
                getPartialV4RefreshToken(), // only showing safely part of the token
            );
          },
          (failure_reason) => {
            res.end(
              "Token refresh was unsuccesful.. refresh token: " +
                getPartialV4RefreshToken() +
                ". Reason = " +
                failure_reason,
            );
          },
        );
      } else {
        logW("WARNING: Unknown request attempt, url = " + requrl, true);
        res.end("ok");
      }
    }

    // TESTING v4 activity fetch
    // TODO: remove this temporary endpoint (just for first testing)
    if (requrl?.includes("v4_activity") && origin != null) {
      res.writeHead(200, { "Content-Type": "application/json" });
      const date_str = get_ISO_yesterday();
      const any_sent = send_v4_activity_get_request(date_str);
      if (any_sent) {
        logi(
          "send_v4_activity_get_request - called and some request sent.",
          true,
        );
      } else {
        logE(
          "send_v4_activity_get_request - called and REPORTED NO REQUEST SENT!!?.",
          true,
        );
      }
      res.end(
        "ok. Started v4 activity fetch request chain with date: " +
          date_str +
          " and " +
          (any_sent
            ? "first request succesfully sent"
            : "HAD ERRORS! - no request sent!"),
      );
    }

    // authcode redirect should income to localhost://8081/authcode
    if (request.url?.includes(AUTH_CALLBACK_URL)) {
      res.writeHead(200, { "Content-Type": "application/json" });
      onV4AuthCallback(request);
      res.end("ok");
    }
    // "MAIN" start page - / - show available endpoints
    if (requrl === "/") {
      // just localhost:8081 (or what ever port)
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        `-- Data-fetcher -server --\n\n${"Endpoints:"}\n${getEndpointDefs()}`,
      );
    }
  });
  // handle listening events when the server is ready
  server.on("listening", () => {
    // const interfaces = os.networkInterfaces();
    // Object.keys(interfaces).forEach((dev) => {
    //   interfaces[dev].forEach((addr) => {
    //     if (addr.family === "IPv4") {
    //       console.log(`  http://${addr.address}:${port}/`);
    //     } else if (addr.family === "IPv6") {
    //       console.log(`  http://[${addr.address}]:${port}/`);
    //     }
    //   });
    // });
    logi("- Server listening - (press CTRL-C to stop the server)", true);
  });
  // -- HANDLE ERRORS --
  server.on("error", (err) => {
    logE("ERROR: " + err, true);
    if (err.message.includes("EADDRINUSE")) {
      logW(
        "WARNING - Address was already in use (check for hanging process on :8081)",
        true,
      );
      exit_code = 1; // if this causes server to close , exit with code 1 (failure)
      logW("WARNING - Shutting down to prevent unwanted side-effects..");
      shutdown_server("Address 8081 was already in use. See log for errors.");
    }
  });
  // -- HANDLE SHUTDOWN --
  server.on("close", () => {
    logE(`SERVER CLOSE - commit_sha: ${cached_commit_sha}`, true);
    clearInterval(standbyInterval);
    process.exit(exit_code); // 1=failure, 0=ok
  });
  // detect terminations
  process.on("SIGINT", () => {
    logBrightyellow("Server terminated by SIGINT");
    shutdown_server("SIGINT");
  });
  process.on("SIGQUIT", () => {
    logBrightyellow("Server terminated by SIGQUIT");
    shutdown_server("SIGQUIT");
  });
  process.on("SIGTERM", () => {
    logBrightyellow("Server terminated by SIGTERM");
    shutdown_server("SIGTERM");
  });

  // -- Starts the server  --
  server.listen(SERVER_PORT);

  logBrightyellow(
    bright(
      cyan(
        `\nData-Fetcher server started. listening on port ${SERVER_PORT}...\n`,
      ),
    ) +
      bright(cyan("Endpoints:\n")) +
      bright(yellow(`http://localhost:${SERVER_PORT}\n`)) +
      yellow(`${getEndpointDefs()}`) +
      yellow("...stop server with [ Ctrl-C ]"),
  );
};
