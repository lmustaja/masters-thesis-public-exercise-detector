import { Response as ResponseNF } from "node-fetch";
import { logE } from "./log";

export const asRecord = (data: unknown): Record<string, string> => {
  return data as Record<string, string>;
};

export const jsonRespToData = async (
  resp: ResponseNF,
): Promise<Record<string, string>> => {
  try {
    const jsondata = await resp.json();
    const data: Record<string, string> = asRecord(jsondata);
    return data;
  } catch (err) {
    logE("Error while reading json data: " + JSON.stringify(err));
    return Promise.reject("Could not parse json data!");
  }
};

export const jsonRespToDataV3 = async (
  resp: Response,
): Promise<Record<string, string>> => {
  const jsondata = await resp.json();
  const data: Record<string, string> = asRecord(jsondata);
  return data;
};
