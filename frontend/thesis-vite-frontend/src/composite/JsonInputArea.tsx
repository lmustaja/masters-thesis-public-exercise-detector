import React, { useContext, type ReactNode } from "react";
import TextArea from "../components/TextArea";
import { ViteButton } from "../components/ViteButton";
import { JsonContext } from "../data/JsonContext";

export type JsonInputAreaProps = {
  jsonId: string;
  label?: string;
  statusText?: string;
  extraStatusClassNames?: string;
  beforeButtonNode?: ReactNode;
  onJsonSubmit?: (val: string) => void;
  submitButtonText?: string;
};

export default function JsonInputArea({
  jsonId,
  label = "Put json body content here:",
  statusText,
  extraStatusClassNames,
  beforeButtonNode,
  onJsonSubmit,
  submitButtonText,
}: JsonInputAreaProps) {
  const { values, placeholders } = useContext(JsonContext);
  const textAreaValue = values?.[jsonId] ?? "";
  const textAreaPlaceholder = placeholders?.[jsonId] ?? "";
  const onSubmit = React.useCallback(
    (textValue) => {
      console.log("submitting given json: " + textValue);
      console.log("given json.length: " + textValue.length);
      onJsonSubmit?.(textValue);
    },
    [onJsonSubmit],
  );

  return (
    <div className="json-input-area column">
      <TextArea
        jsonId={jsonId}
        label={label}
        placeholder={textAreaPlaceholder ?? ""}
      />
      {beforeButtonNode ?? beforeButtonNode}
      <div className="button-wrapper">
        <ViteButton
          text={submitButtonText ?? `submit?`}
          onClick={() => onSubmit(textAreaValue)}
        />
        <label
          className={
            "status-text-label" +
            (extraStatusClassNames ? ` ${extraStatusClassNames}` : "")
          }
        >
          {statusText}
        </label>
      </div>
    </div>
  );
}
