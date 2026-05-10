export const getTimestamp = (_now = Date.now()): string => {
  const dateISOstr = new Date(_now).toISOString();
  return dateISOstr;
};

export const get_ISO_today = (_now = Date.now()) => {
  const fullTimestamp = getTimestamp(_now);
  const beforeT = fullTimestamp.split("T")[0];
  return beforeT;
};
