import { useContext, useState } from "react";
import { JsonContext } from "../data/JsonContext";

export type TextAreaProps = {
  label: string;
  jsonId: string;
  // onSetValueCallback: (value: string) => void;
  placeholder?: string;
};

export default function TextArea({
  label,
  jsonId,
  // onSetValueCallback,
  placeholder,
}: TextAreaProps) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [_focus, setFocused] = useState<boolean>(false);
  const { values, setValue } = useContext(JsonContext);
  const value = values?.[jsonId] ?? "";
  // console.log("TextArea." + jsonId + ".value= " + value);

  return (
    <div className="text-input-wrapper column">
      <label className="input-area-label">{label}</label>
      <textarea
        className="text-area"
        placeholder={placeholder}
        value={value}
        onChange={(e) => {
          setValue(jsonId, e.target.value);
          // onSetValueCallback(e.target.value);
        }}
        // onInput={(inpt) => onInputChanged(inpt)}

        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
    </div>
  );
}
