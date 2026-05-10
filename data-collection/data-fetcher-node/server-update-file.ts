import { logD, logE, logi } from "./common/log";
import * as fs from "fs";

// helpers for saving stuff to file
const ENV_PATH = "./.env";
export const update_env_param = (key: string, value: string): boolean => {
  logi(`updating .env file variable "${key}" value..(value hidden)`);
  logD("value: " + value);

  if (fs.existsSync(ENV_PATH)) {
    const content = fs.readFileSync(ENV_PATH, { encoding: "utf8" });
    // logD("env file content: " + content);
    let new_content = "";
    let existing_param_found = false;
    const lines = content.split("\n");
    for (const line of lines) {
      // logD("line: " + line);
      let replaced_line = `${line}\n`; // default = same
      if (line.length > 1) {
        const variable_name = line.split("=")[0];
        const name_len = variable_name.length;
        // if matching name (for searched param)
        if (name_len > 0 && key === variable_name) {
          logD(
            "matching .env variable found - " +
              variable_name +
              " - replacing value..",
          );
          // then write the line with new value
          replaced_line = `${variable_name}=${value}\n`;
          existing_param_found = true;
        }
        new_content += replaced_line;
      }
    }
    if (!existing_param_found) {
      // write as new variable
      new_content += `${key}=${value}\n`;
    }
    logD("Writing replaced .env content..");
    fs.writeFileSync(ENV_PATH, new_content);
    logD(".env content written.");
    return true; //succesful write
  } else {
    logE("ERROR: could not find file " + ENV_PATH, true);
  }
  return false;
};

export const get_env_param = (param: string): string | null => {
  return get_env_param_or_null(param);
};

export const get_env_param_or_null = (param: string): string | null => {
  logi(`reading from .env file variable, param: "${param}"`);
  let value: string | null = null;
  if (fs.existsSync(ENV_PATH)) {
    const content = fs.readFileSync(ENV_PATH, { encoding: "utf8" });
    // logD("env file content: " + content);
    const lines = content.split("\n");
    for (const line of lines) {
      // logD("line: " + line);
      if (line.length > 1) {
        const variable_name = line.split("=")[0];
        const name_len = variable_name.length;
        // if matching name (for searched param)
        if (param === variable_name) {
          logD("matching .env variable found - " + variable_name);
          // then return the value
          const only_value = line.substring(name_len + 1); // +1 is the '='-char
          value = only_value;
          break; // break the lines reading - can return
        }
      }
    }
  } else {
    logE("ERROR: could not find file " + ENV_PATH);
    return null;
  }

  // logD("param value: " + value); // reduced excessive loggin - enable for token debugging
  return value;
};
