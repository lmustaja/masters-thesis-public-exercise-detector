export const getMilliseconds = (_now = Date.now()): number => _now;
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
export const get_ISO_day_with_diff_days = (
  diff_days: number,
  _now = Date.now(),
) => {
  const result_ms = _now + FULL_DAY_MS * diff_days;
  const fullTimestamp = getTimestamp(result_ms);
  const beforeT_day = fullTimestamp.split("T")[0];
  return beforeT_day;
};

export const get_ISO_yesterday = (_now = Date.now()) => {
  return get_ISO_day_with_diff_days(-1, _now);
};

export const get_ISO_diff_date_from_date_str = (
  date_str: string,
  diff_days: number,
) => {
  const date_as_date = new Date(date_str);
  const date_as_ms = date_as_date.getTime();
  return get_ISO_day_with_diff_days(diff_days, date_as_ms);
};
