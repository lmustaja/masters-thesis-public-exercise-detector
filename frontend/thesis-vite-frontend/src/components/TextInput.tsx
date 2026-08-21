import { useState } from "react";

export type TextInputProps = {
  label: string;
  type: string;
  placeholder?: string;
};

export default function TextInput({
  label,
  type = "text",
  placeholder,
}: TextInputProps) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [_focus, setFocused] = useState<boolean>(false);
  const [value, setValue] = useState<string>("");

  return (
    <div className="text-input-wrapper">
      <label className="input-label">{label}</label>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        // onInput={(inpt) => onInputChanged(inpt)}

        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
    </div>
  );
}
