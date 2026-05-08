/* eslint-disable @typescript-eslint/no-unused-vars */
// Simple coloring helpers for better logging

// Formatting
const END_FORMATTING = "\x1b[0m";
const BRIGHT = "\x1b[1m";
const DIM = "\x1b[2m";
const UNDERSCORE = "\x1b[4m";
const BLINK = "\x1b[5m";
const REVERSE = "\x1b[7m";
const HIDDEN = "\x1b[8m";

// Backgrounds
const BG_BLACK = "\x1b[40m";
const BG_RED = "\x1b[41m";
const BG_GREEN = "\x1b[42m";
const BG_YELLOW = "\x1b[43m";
const BG_BLUE = "\x1b[44m";
const BG_MAGENTA = "\x1b[45m";
const BG_CYAN = "\x1b[46m";
const BG_WHITE = "\x1b[47m";
const BG_GRAY = "\x1b[100m";

// Foregrounds
const BLACK = "\x1b[30m";
const RED = "\x1b[31m";
const YELLOW = "\x1b[33m";
const GREEN = "\x1b[32m";
const BLUE = "\x1b[34m";
const MAGENTA = "\x1b[35m";
const CYAN = "\x1b[36m";
const WHITE = "\x1b[37m";
const GRAY = "\x1b[90m";

// Non-color formatters
export const bright = (str: string) => {
  return `${BRIGHT}${str}${END_FORMATTING}`;
};
export const dim = (str: string) => {
  return `${BRIGHT}${str}${END_FORMATTING}`;
};
export const underscore = (str: string) => {
  return `${BRIGHT}${str}${END_FORMATTING}`;
};
export const blink = (str: string) => {
  return `${BRIGHT}${str}${END_FORMATTING}`;
};

// Color -formatters
export const red = (str: string) => {
  return `${RED}${str}${END_FORMATTING}`;
};
export const yellow = (str: string) => {
  return `${YELLOW}${str}${END_FORMATTING}`;
};
export const green = (str: string) => {
  return `${GREEN}${str}${END_FORMATTING}`;
};
export const blue = (str: string) => {
  return `${BLUE}${str}${END_FORMATTING}`;
};
export const cyan = (str: string) => {
  return `${CYAN}${str}${END_FORMATTING}`;
};
export const magenta = (str: string) => {
  return `${MAGENTA}${str}${END_FORMATTING}`;
};

// Log-wrappers
export const logYellow = (str: string) => {
  console.log(yellow(str));
};
export const logBrightyellow = (str: string) => {
  console.log(bright(yellow(str)));
};
export const logBrightRed = (str: string) => {
  console.log(bright(red(str)));
};
export const LogBrightGreen = (str: string) => {
  console.log(bright(green(str)));
};
export const LogBrightCyan = (str: string) => {
  console.log(bright(cyan(str)));
};
export const LogCyan = (str: string) => {
  console.log(cyan(str));
};

export default {
  yellow,
  // log-wrappers for easier use
  logYellow,
  logBrightRed,
  LogBrightGreen,
};
