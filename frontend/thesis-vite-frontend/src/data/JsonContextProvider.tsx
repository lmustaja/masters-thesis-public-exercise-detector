import { useState, useCallback, type ReactNode } from "react";
import { JsonContext, type JsonMap } from "./JsonContext";

export const JsonProvider = ({ children }: { children: ReactNode }) => {
  const [values, setValues] = useState<JsonMap>({});

  const getValue = useCallback(
    (id: string) => values[id] ?? "{}", // default empty object
    [values],
  );

  const setValue = useCallback((id: string, value: string) => {
    setValues((prev) => ({ ...prev, [id]: value }));
  }, []);

  const resetValue = useCallback((id: string) => {
    setValues((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  return (
    <JsonContext.Provider value={{ values, getValue, setValue, resetValue }}>
      {children}
    </JsonContext.Provider>
  );
};
