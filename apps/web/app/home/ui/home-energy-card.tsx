import { Button, Flex, Typography } from "antd";
import { Activity } from "lucide-react";
import { Link } from "react-router";
import type { EnergyBalance } from "../../performance/domain/energy-balance";

type HomeEnergyCardProps = {
  balance: EnergyBalance;
};

export function HomeEnergyCard({ balance }: HomeEnergyCardProps) {
  const surplus = balance.balance_kcal >= 0;

  return (
    <Flex vertical gap={12}>
      <Flex align="center" justify="space-between" gap={12} wrap>
        <Typography.Text strong>Energy balance</Typography.Text>
        <Link to="/performance">
          <Button>Open performance</Button>
        </Link>
      </Flex>
      <Link
        to="/performance"
        className="block rounded-2xl border border-slate-900/[0.06] bg-white px-5 py-4 no-underline shadow-xs transition-colors hover:bg-[#eff6ff]/40"
      >
        <Flex align="center" gap={12}>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eff6ff] text-[#007aff]">
            <Activity size={20} strokeWidth={1.9} aria-hidden />
          </div>
          <div className="min-w-0">
            <Typography.Text strong className="!block !text-base tabular-nums">
              {balance.eaten_kcal.toLocaleString()} eaten · {balance.spent_kcal.toLocaleString()} spent
            </Typography.Text>
            <Typography.Text type="secondary" className="!block !text-xs tabular-nums">
              {Math.abs(balance.balance_kcal).toLocaleString()} kcal estimated {surplus ? "surplus" : "deficit"} this week
            </Typography.Text>
          </div>
        </Flex>
      </Link>
    </Flex>
  );
}
