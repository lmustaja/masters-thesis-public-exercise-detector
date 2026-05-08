// Simple coloring helpers for better logging

const START_YELLOW = "\x1b[33m";
const END_FORMATTING = "\x1b[0m";

export const yellow = (str: string) => {
  return `${START_YELLOW}${str}${END_FORMATTING}`;
};

export const logYellow = (str: string) => {
  console.log(yellow(str));
};

export default {
  yellow,
  // log-wrappers for easier use
  logYellow,
};
