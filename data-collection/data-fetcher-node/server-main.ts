import { Server } from "node:http";
import {
  bright,
  cyan,
  logBrightRed,
  logBrightyellow,
  yellow,
} from "./common/colors";
import { logE } from "./common/log";

// --------------------------
// CONSTANTS
// --------------------------
// types
type Endpoints = {
  [key: string]: string;
};
// constants
const SERVER_PORT = 8081;
const ENDPOINTS: Endpoints = {
  "/hello": "for quick test response - check if server is up",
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

  const AUTH_CALLBACK_URL = "/authcode";
  server.on("request", (request, res) => {
    const requrl: string = request?.url?.toString() ?? "";
    logBrightyellow("Received request url: " + requrl);
    const definedEndpoints = Object.keys(ENDPOINTS);
    if (definedEndpoints.includes(requrl)) {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end("ok");
    }

    if (request.url == AUTH_CALLBACK_URL) {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end("ok");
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
  });
  // -- HANDLE SHUTDOWN --
  server.on("close", () => {
    logBrightRed("SERVER CLOSE ");
  });
  // detect terminations
  process.on("SIGINT", () => {
    logBrightyellow("Server terminated by SIGINT");
  });
  process.on("SIGQUIT", () => {
    logBrightyellow("Server terminated by SIGQUIT");
  });
  process.on("SIGTERM", () => {
    logBrightyellow("Server terminated by SIGTERM");
  });

  // -- Starts the server  --
  await server.listen(SERVER_PORT);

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
