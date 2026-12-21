import { ArrowLeftOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { useNavigate } from "react-router";

type BackButtonProps = {
  to?: string;
  fallbackTo?: string;
  onClick?: () => void;
  label?: string;
  compact?: boolean;
  className?: string;
};

function hasInAppHistory(): boolean {
  if (typeof window === "undefined") return false;
  const state = window.history.state as { idx?: unknown } | null;
  return typeof state?.idx === "number" && state.idx > 0;
}

export function BackButton({
  to,
  fallbackTo,
  onClick,
  label = "Go back",
  compact = false,
  className,
}: BackButtonProps) {
  const navigate = useNavigate();

  function handleBack() {
    if (onClick) {
      onClick();
      return;
    }
    if (hasInAppHistory()) {
      navigate(-1);
      return;
    }
    const fallback = to ?? fallbackTo;
    if (fallback) {
      navigate(fallback);
      return;
    }
    navigate(-1);
  }

  const sizeClass = compact ? "!h-10 !w-10 !min-w-10 !px-0" : "!h-10 !px-2";
  const classes = [
    "self-start !text-[rgba(0,0,0,0.88)] hover:!bg-[rgba(0,0,0,0.04)] hover:!text-black",
    sizeClass,
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Button
      type="text"
      shape={compact ? "circle" : undefined}
      aria-label={label}
      icon={<ArrowLeftOutlined className={compact ? "text-base" : "text-lg"} />}
      className={classes}
      onClick={handleBack}
    >
      {compact ? null : label}
    </Button>
  );
}
