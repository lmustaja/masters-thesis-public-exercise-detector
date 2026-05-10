import { Response } from "node-fetch";

export const asRecord = (data: unknown): Record<string, string> => {
  return data as Record<string, string>;
};

export const jsonRespToData = async (
  resp: Response,
): Promise<Record<string, string>> => {
  const jsondata = await resp.json();
  const data: Record<string, string> = asRecord(jsondata);
  return data;
};
