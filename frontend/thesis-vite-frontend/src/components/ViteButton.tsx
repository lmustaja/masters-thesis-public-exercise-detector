import type { ReactElement } from "react";

export type ButtonProps = {
  text: string;
  onClick: () => void;
  classNameOverride?: string;
};

export const ViteButton = ({
  text,
  onClick,
  classNameOverride,
}: ButtonProps): ReactElement => {
  return (
    <button
      type="button"
      className={classNameOverride ?? "counter"}
      onClick={() => onClick()}
    >
      {text}
    </button>
  );
};
