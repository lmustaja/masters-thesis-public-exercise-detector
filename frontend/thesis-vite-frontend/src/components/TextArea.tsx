import { useState } from "react";

export type TextAreaProps = {
  label: string;
  onSetValueCallback: (value: string) => void;
  placeholder?: string;
};

export default function TextArea({
  label,
  onSetValueCallback,
  placeholder,
}: TextAreaProps) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [_focus, setFocused] = useState<boolean>(false);
  const [value, setValue] = useState<string>("");

  return (
    <div className="text-input-wrapper column">
      <label className="input-area-label">{label}</label>
      <textarea
        placeholder={placeholder}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          onSetValueCallback(e.target.value);
        }}
        // onInput={(inpt) => onInputChanged(inpt)}

        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
    </div>
  );
}
