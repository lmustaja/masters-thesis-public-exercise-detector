import * as fs from "fs";
import { logD, logE, logi, logW } from "./log";
import { bright, red } from "./colors";

/** Appends given content to file (remember to add line-breaks!)
 *
 * If file doesn't exist, creates empty file first
 *
 */
export const append_to_file = (filepath: string, append_content: string) => {
  // ensuring filepath - directories and the file
  const success = create_file_if_not_existing(filepath);
  if (!success) {
    logE("ERROR: Error appending to file - error during creating filepath!");
    return false;
  }
  // Append to file
  let success2 = true;
  try {
    fs.appendFileSync(filepath, append_content);
  } catch (err) {
    logE(
      "ERROR: Error appending to file - error during appending! err=" +
        JSON.stringify(err),
    );
    success2 = false;
  }
  return success2;
};

export const replace_file = (
  filepath: string,
  file_content: string,
  log_to_file: boolean = false,
) => {
  const ensuring_success = create_file_if_not_existing(filepath);
  if (!ensuring_success) {
    logE(
      "ERROR: Error replacing file - error during ensuring filepath!",
      log_to_file,
    );
    return false;
  }
  // Write the file
  logi(
    "Writing to file " +
      filepath +
      ".. (content length = " +
      String(file_content.length) +
      ")",
    log_to_file,
  );
  if (file_content.length <= 1) {
    logW(bright(red("WARNING! Trying to save empty file!")), true);
  } else if (file_content.length <= 30) {
    logW(
      bright(
        `WARNING! Trying to save ALMOST empty file! (file_content.length: ${file_content.length})`,
      ),
      true,
    );
  }
  fs.writeFileSync(filepath, file_content, { encoding: "utf8" });
  return true;
};

export const create_file_if_not_existing = (filepath: string) => {
  const exists_already = is_file_existing(filepath);
  if (!exists_already) {
    let success = true;
    logD("not existing, creating path and file...");
    try {
      if (filepath.includes("/")) {
        logD("filepath = " + filepath);
        const parts = filepath.split("/");
        const fileName = parts[parts.length - 1];
        logD("fileName = " + fileName);
        const dirFilePath = filepath.substring(
          0,
          filepath.length - fileName.length - 1, // remove also '/'
        );
        // creating directories if not existing
        logD("dirFilePath = " + dirFilePath);
        fs.mkdirSync(dirFilePath, { recursive: true });
      }
      fs.writeFileSync(filepath, ""); // creates with empty data
    } catch (err) {
      logE("ERROR while creating file: " + JSON.stringify(err));
      success = false;
    }
    return success;
  }
  return true; // success, file exists already
};

export const is_file_existing = (filepath: string) => {
  return fs.existsSync(filepath);
};

export const get_file_content = (filepath: string): boolean | string => {
  if (!is_file_existing(filepath)) {
    return false;
  }
  const file_content = fs.readFileSync(filepath, { encoding: "utf8" });
  return file_content;
};
