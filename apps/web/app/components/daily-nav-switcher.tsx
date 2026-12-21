import { Segmented } from "antd";
import { useNavigate } from "react-router";

type DailyNavSwitcherProps = {
  active: "habits" | "schedule";
};

export function DailyNavSwitcher({ active }: DailyNavSwitcherProps) {
  const navigate = useNavigate();

  return (
    <div className="mb-4 md:hidden">
      <Segmented
        block
        value={active}
        onChange={(value) => navigate(value === "habits" ? "/habits" : "/schedule")}
        options={[
          { label: "Habits", value: "habits" },
          { label: "Schedule", value: "schedule" },
        ]}
      />
    </div>
  );
}
