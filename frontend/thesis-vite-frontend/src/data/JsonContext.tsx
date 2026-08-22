import { createContext } from "react";

export type JsonMap = Record<string, string>;

type JsonContextType = {
  values: JsonMap;
  placeholders: JsonMap;
  getValue: (id: string) => string;
  setValue: (id: string, value: string) => void;
  setPlaceholder: (id: string, placeholder: string) => void;
  // optional helpers
  resetValue: (id: string) => void;
};

export const JsonContext = createContext<JsonContextType | null>(null);
