import { ArrowLeftOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { useNavigate } from "react-router";

type BackButtonProps = {
  to?: string;
  fallbackTo?: string;
  onClick?: () => void;
  label?: string;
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

  return (
    <Button
      type="text"
      aria-label={label}
      icon={<ArrowLeftOutlined className="text-lg" />}
      className="!h-10 !px-2 !text-[rgba(0,0,0,0.88)] hover:!bg-[rgba(0,0,0,0.04)] hover:!text-black"
      onClick={handleBack}
    >
      {label}
    </Button>
  );
}
