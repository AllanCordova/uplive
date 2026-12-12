import { Input } from "antd";
import { useState } from "react";
import { formatDecimal, parseDecimal } from "./decimal-parse";

type DecimalFieldProps = {
  value: number | null;
  placeholder?: string;
  disabled?: boolean;
  integer?: boolean;
  min?: number;
  size?: "middle" | "large";
  onCommit: (value: number | null) => void;
};

export function DecimalField({
  value,
  placeholder,
  disabled,
  integer = false,
  min,
  size = "middle",
  onCommit,
}: DecimalFieldProps) {
  const [focused, setFocused] = useState(false);
  const [text, setText] = useState(formatDecimal(value));
  const shown = focused ? text : formatDecimal(value);

  function accepted(next: number | null) {
    return next == null || min == null || next >= min;
  }

  function commit() {
    const next = parseDecimal(text, integer);
    const saved = accepted(next) ? next : value;
    setText(formatDecimal(saved));
    setFocused(false);
    if (saved !== value) onCommit(saved);
  }

  return (
    <Input
      size={size}
      inputMode={integer ? "numeric" : "decimal"}
      placeholder={placeholder}
      disabled={disabled}
      value={shown}
      onFocus={() => {
        setText(formatDecimal(value));
        setFocused(true);
      }}
      onChange={(event) => {
        const nextText = event.target.value.replace(",", ".");
        setText(nextText);
        const next = parseDecimal(nextText, integer);
        if (accepted(next)) onCommit(next);
      }}
      onBlur={commit}
      onPressEnter={commit}
    />
  );
}
