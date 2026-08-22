const zeroPadded = (str: string | number, am: number = 2): string => {
  const str2: string = `${str}`;
  if (str2.length < am) {
    let zeroes: string = "0";
    while (zeroes.length + str2.length < am) {
      zeroes += "0";
    }
    return zeroes + str2;
  }
  return str2;
};

export const dayMinuteToHHmmString = (
  i: number,
  minutesDataOffset: number,
  reduceLabels: boolean = false,
  showOnMinutes = ["00", "30"],
): string => {
  const currentMin: number = i + minutesDataOffset;
  const h = Math.floor(currentMin / 60);
  const m = currentMin - h * 60;
  const hh: string = zeroPadded(h);
  const mm: string = zeroPadded(m);
  if (reduceLabels && !showOnMinutes.includes(mm)) {
    return "";
  }
  return `${hh}:${mm}`;
};
