import type { ReactElement } from "react";

export type ButtonProps = {
  text: string;
  onClick: () => void;
};

export const ViteButton = ({ text, onClick }: ButtonProps): ReactElement => {
  return (
    <button type="button" className="counter" onClick={() => onClick()}>
      {text}
    </button>
  );
};
