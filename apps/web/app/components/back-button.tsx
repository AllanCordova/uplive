import { ArrowLeftOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { Link, useNavigate } from "react-router";

type BackButtonProps = {
  to?: string;
  onClick?: () => void;
  label?: string;
};

const iconClassName =
  "inline-flex h-10 w-10 items-center justify-center rounded-lg text-[rgba(0,0,0,0.88)] no-underline transition-colors hover:bg-[rgba(0,0,0,0.04)] hover:text-black";

export function BackButton({
  to,
  onClick,
  label = "Go back",
}: BackButtonProps) {
  const navigate = useNavigate();

  if (to) {
    return (
      <Link to={to} aria-label={label} className={iconClassName}>
        <ArrowLeftOutlined className="text-lg" />
      </Link>
    );
  }

  return (
    <Button
      type="text"
      aria-label={label}
      icon={<ArrowLeftOutlined className="text-lg" />}
      className="!h-10 !w-10 !text-[rgba(0,0,0,0.88)] hover:!bg-[rgba(0,0,0,0.04)] hover:!text-black"
      onClick={onClick ?? (() => navigate(-1))}
    />
  );
}
