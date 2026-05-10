// All timer-related helpers
export const delay_ms = (time_ms: number) =>
  new Promise((resl) => setTimeout(resl, time_ms));
