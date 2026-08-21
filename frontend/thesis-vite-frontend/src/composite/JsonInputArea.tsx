import React from "react";
import TextArea from "../components/TextArea";
import { ViteButton } from "../components/ViteButton";

export type JsonInputAreaProps = {
  label?: string;
  onJsonSubmit?: (val: string) => void;
};

export default function JsonInputArea({
  label = "Put json body content here:",
  onJsonSubmit,
}: JsonInputAreaProps) {
  const onSubmit = React.useCallback(
    (textValue) => {
      console.log("submitting given json: " + textValue);
      onJsonSubmit?.(textValue);
    },
    [onJsonSubmit],
  );

  const [textAreaValue, onSetValue] = React.useState<string>("");

  return (
    <div className="json-input-area column">
      <TextArea label={label} onSetValueCallback={onSetValue} />
      <div className="button-wrapper">
        <ViteButton text={`submit?`} onClick={() => onSubmit(textAreaValue)} />
      </div>
    </div>
  );
}
