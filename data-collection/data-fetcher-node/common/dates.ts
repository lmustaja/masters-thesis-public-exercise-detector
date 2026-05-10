export const getTimestamp = (_now = Date.now()): string => {
  const dateISOstr = new Date(_now).toISOString();
  return dateISOstr;
};

export const get_ISO_today = (_now = Date.now()) => {
  const fullTimestamp = getTimestamp(_now);
  const beforeT = fullTimestamp.split("T")[0];
  return beforeT;
};

const FULL_DAY_MS = 1000 * 60 * 60 * 24;
export const get_ISO_yesterday = (_now = Date.now()) => {
  const yesterday_ms = _now - FULL_DAY_MS;
  const fullTimestamp = getTimestamp(yesterday_ms);
  const beforeT_yesterday = fullTimestamp.split("T")[0];
  return beforeT_yesterday;
};
