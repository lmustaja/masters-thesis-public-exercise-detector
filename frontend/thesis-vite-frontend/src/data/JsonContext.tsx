import { createContext } from "react";

export type JsonMap = Record<string, string>;

type JsonContextType = {
  values: JsonMap;
  getValue: (id: string) => string;
  setValue: (id: string, value: string) => void;
  // optional helpers
  resetValue: (id: string) => void;
};

export const JsonContext = createContext<JsonContextType | null>(null);
