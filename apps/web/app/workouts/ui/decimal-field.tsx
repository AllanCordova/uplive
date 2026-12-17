import { Input } from "antd";
import { useState } from "react";
import { formatDecimal, parseDecimal } from "./decimal-parse";

type DecimalFieldProps = {
  value: number | null;
  placeholder?: string;
  suffix?: string;
  ariaLabel?: string;
  className?: string;
  disabled?: boolean;
  integer?: boolean;
  min?: number;
  size?: "small" | "middle" | "large";
  onCommit: (value: number | null) => void;
};

export function DecimalField({
  value,
  placeholder,
  suffix,
  ariaLabel,
  className,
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
      aria-label={ariaLabel}
      className={["tabular-nums font-medium", className ?? ""].filter(Boolean).join(" ")}
      suffix={
        suffix ? (
          <span
            aria-hidden="true"
            className={`select-none text-xs font-medium text-slate-400 transition-opacity ${
              shown ? "opacity-100" : "opacity-0"
            }`}
          >
            {suffix}
          </span>
        ) : undefined
      }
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
