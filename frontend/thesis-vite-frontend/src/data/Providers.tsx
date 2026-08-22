import type { ReactNode } from "react";
import { JsonProvider } from "./JsonContextProvider";

export type ProvidersProps = {
  children: ReactNode;
};

export const Providers = ({ children }: ProvidersProps) => {
  return <JsonProvider>{children}</JsonProvider>;
};
