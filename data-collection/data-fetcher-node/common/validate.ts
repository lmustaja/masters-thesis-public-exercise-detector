import { logE } from "./log";

// prettier-ignore
const VALID_MONTHS = [
  "01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"
]
// prettier-ignore
const VALID_DATES = [
  "01", "02", "03", "04", "05", "06", "07", "08", "09", "10",
  "11", "12", "13", "14", "15", "16", "17", "18", "19", "20",
  "21", "22", "23", "24", "25", "26", "27", "28", "29", "30", "31"
]
/** validates date_str to be in format yyyy-mm-dd and has valid date */
export const validate_date_str = (date_str: string) => {
  // has to be correct length, yyyy-mm-dd = 10 characters
  const len = date_str.length;
  if (len !== 10) {
    logE(
      "VALIDATION ERROR: date_str was not correct length! expected 10, was: " +
        len +
        ". date_str=" +
        date_str,
    );
    return false;
  }
  // has to have valid year (202x is enough now, updated if needed more.)
  if (date_str.substring(0, 3) !== "202") {
    logE("VALIDATION ERROR: date_str's year did not start with 202!");
    return false;
  }
  // has dashes in correct positions
  const first_dash = date_str.indexOf("-");
  if (first_dash != 4) {
    logE(
      "VALIDATION ERROR: date_str should have dash at index 4! was " +
        first_dash,
    );
    return false;
  }
  const second_dash = date_str.indexOf("-", first_dash + 1);
  if (second_dash != 7) {
    logE(
      "VALIDATION ERROR: date_str should have SECOND dash at index 7! was " +
        second_dash,
    );
    return false;
  }
  const the_next_dash = date_str.indexOf("-", second_dash + 1);
  if (the_next_dash != -1) {
    logE(
      "VALIDATION ERROR: date_str should NOT have a dash after index 7! was " +
        the_next_dash,
    );
    return false;
  }
  // has to have valid month
  const month = date_str.substring(5, 7);
  if (!VALID_MONTHS.includes(month)) {
    logE("VALIDATION ERROR: date_str's month not valid! was:" + month);
    return false;
  }
  // has to have valid date
  const date = date_str.substring(8, 10);
  if (!VALID_DATES.includes(date)) {
    logE("VALIDATION ERROR: date_str's date not valid! was:" + date);
    return false;
  }
  // Otherwise valid
  return true;
};
