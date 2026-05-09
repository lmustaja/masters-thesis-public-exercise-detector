import { Server } from "node:http";
import {
  bright,
  cyan,
  logBrightRed,
  logBrightyellow,
  yellow,
} from "./common/colors";
import { logE, logW } from "./common/log";
import { fetch_test_1 } from "./server-fetching";

// --------------------------
// CONSTANTS
// --------------------------
// types
type Endpoints = {
  [key: string]: string;
};
// constants
const SERVER_PORT = 8081;
const BASE_URL = `http://localhost:${SERVER_PORT}`;
const ENDPOINTS: Endpoints = {
  "/hello": `${BASE_URL}/hello - for quick test response - check if server is up`,
  "/shutdown": `${BASE_URL}/shutdown - for shutting down the server - to kill hanging server`,
  "/testfetch": `${BASE_URL}/testfetch - test POST to /upload - (ensure mintty is up)`,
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

// server main functionality
export const server_main = async (server: Server) => {
  logBrightyellow("SERVER-main started");

  const shutdown_server = (reason_str: string) => {
    logW("Shutting down server, reason: " + reason_str);
    server.closeAllConnections();
    server.close();
  };

  const AUTH_CALLBACK_URL = "/authcode";
  server.on("request", (request, res) => {
    const requrl: string = request?.url?.toString() ?? "";
    logBrightyellow("Received request url: " + requrl);
    const definedEndpoints = Object.keys(ENDPOINTS);
    if (definedEndpoints.includes(requrl)) {
      res.writeHead(200, { "Content-Type": "application/json" });
      if (requrl === "/hello") {
        res.end("Hello there!");
      } else if (requrl === "/shutdown") {
        res.end("Ok. Shutting server down..");
        shutdown_server("/shutdown -request");
      } else if (requrl === "/testfetch") {
        res.end("Ok. Sending POST request...");
        fetch_test_1();
      } else {
        res.end("ok");
      }
    }

    if (request.url == AUTH_CALLBACK_URL) {
      res.writeHead(200, { "Content-Type": "application/json" });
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
    //   ifaces[dev].forEach((addr) => {
    //     if (addr.family === "IPv4") {
    //       console.log(`  http://${addr.address}:${port}/`);
    //     } else if (addr.family === "IPv6") {
    //       console.log(`  http://[${addr.address}]:${port}/`);
    //     }
    //   });
    // });
    console.log("server listening.. Press CTRL-C to stop the server");
  });
  // -- HANDLE ERRORS --
  server.on("error", (err) => {
    logBrightRed("ERROR: " + err);
    if (err.message.includes("EADDRINUSE")) {
      logW(
        "WARNING - Address was already in use (check for hanging process on :8081)",
      );
    }
  });
  // -- HANDLE SHUTDOWN --
  server.on("close", () => {
    logBrightRed("SERVER CLOSE");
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

  logE(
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
