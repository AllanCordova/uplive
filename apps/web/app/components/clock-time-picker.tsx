import { ClockCircleOutlined } from "@ant-design/icons";
import { Button, Flex, Input, Popover, Typography } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import { useState } from "react";

type ClockMode = "hour" | "minute";

type ClockTimePickerProps = {
  value?: Dayjs | null;
  onChange?: (value: Dayjs | null) => void;
};

const HOURS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

function polar(index: number, total: number, radius: number) {
  const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
  return {
    x: 100 + radius * Math.cos(angle),
    y: 100 + radius * Math.sin(angle),
  };
}

function displayHour(value: Dayjs) {
  const hour = value.hour() % 12;
  return hour === 0 ? 12 : hour;
}

function formatInput(value?: Dayjs | null) {
  return value ? value.format("h:mm A") : "";
}

function ClockFace({
  value,
  onChange,
}: {
  value: Dayjs;
  onChange: (next: Dayjs) => void;
}) {
  const [mode, setMode] = useState<ClockMode>("hour");
  const isPm = value.hour() >= 12;
  const activeHour = displayHour(value);
  const activeMinute = (Math.round(value.minute() / 5) * 5) % 60;
  const handIndex = mode === "hour" ? activeHour % 12 : activeMinute / 5;
  const hand = polar(handIndex, 12, 68);
  const ticks = mode === "hour" ? HOURS : MINUTES;

  function emit(next: Dayjs) {
    onChange(next.second(0).millisecond(0));
  }

  function pickHour(hour12: number) {
    emit(value.hour((hour12 % 12) + (isPm ? 12 : 0)));
    setMode("minute");
  }

  function pickMinute(minute: number) {
    emit(value.minute(minute));
  }

  function setPeriod(pm: boolean) {
    emit(value.hour((displayHour(value) % 12) + (pm ? 12 : 0)));
  }

  return (
    <Flex vertical gap={12} align="center" className="w-72 p-1">
      <Flex gap={8} align="baseline" justify="center">
        <button
          type="button"
          className={`border-0 bg-transparent p-0 text-3xl font-semibold tabular-nums ${
            mode === "hour" ? "text-[#16a34a]" : "text-[rgba(0,0,0,0.45)]"
          }`}
          onClick={() => setMode("hour")}
        >
          {String(activeHour).padStart(2, "0")}
        </button>
        <Typography.Text className="!text-3xl !text-[rgba(0,0,0,0.45)]">:</Typography.Text>
        <button
          type="button"
          className={`border-0 bg-transparent p-0 text-3xl font-semibold tabular-nums ${
            mode === "minute" ? "text-[#16a34a]" : "text-[rgba(0,0,0,0.45)]"
          }`}
          onClick={() => setMode("minute")}
        >
          {String(activeMinute).padStart(2, "0")}
        </button>
        <Flex vertical gap={4} className="ml-2">
          <Button size="small" type={!isPm ? "primary" : "default"} onClick={() => setPeriod(false)}>
            AM
          </Button>
          <Button size="small" type={isPm ? "primary" : "default"} onClick={() => setPeriod(true)}>
            PM
          </Button>
        </Flex>
      </Flex>

      <svg viewBox="0 0 200 200" className="h-52 w-52 select-none" role="img" aria-label="Clock">
        <circle cx="100" cy="100" r="92" fill="#f7faf7" stroke="#e5e7eb" strokeWidth="2" />
        <line x1="100" y1="100" x2={hand.x} y2={hand.y} stroke="#22c55e" strokeWidth="3" strokeLinecap="round" />
        <circle cx="100" cy="100" r="5" fill="#22c55e" />
        {ticks.map((tick, index) => {
          const point = polar(mode === "hour" ? tick % 12 : index, 12, 72);
          const active = mode === "hour" ? tick === activeHour : tick === activeMinute;
          return (
            <g
              key={`${mode}-${tick}`}
              className="cursor-pointer"
              onClick={() => (mode === "hour" ? pickHour(tick) : pickMinute(tick))}
            >
              <circle cx={point.x} cy={point.y} r={active ? 16 : 14} fill={active ? "#22c55e" : "transparent"} />
              <text
                x={point.x}
                y={point.y}
                textAnchor="middle"
                dominantBaseline="central"
                className="text-[13px] font-medium"
                fill={active ? "#ffffff" : "rgba(0,0,0,0.75)"}
              >
                {mode === "hour" ? tick : String(tick).padStart(2, "0")}
              </text>
            </g>
          );
        })}
      </svg>
    </Flex>
  );
}

export function ClockTimePicker({ value, onChange }: ClockTimePickerProps) {
  const [open, setOpen] = useState(false);
  const draft = value ?? dayjs().hour(9).minute(0).second(0).millisecond(0);

  return (
    <Popover
      trigger="click"
      open={open}
      onOpenChange={setOpen}
      placement="bottomLeft"
      content={
        <Flex vertical gap={8}>
          <ClockFace
            value={draft}
            onChange={(next) => {
              onChange?.(next);
            }}
          />
          <Flex justify="space-between">
            <Button
              type="link"
              onClick={() => {
                onChange?.(null);
                setOpen(false);
              }}
            >
              Clear
            </Button>
            <Button type="primary" onClick={() => setOpen(false)}>
              Done
            </Button>
          </Flex>
        </Flex>
      }
    >
      <Input
        readOnly
        size="large"
        className="w-full cursor-pointer"
        placeholder="Pick a time"
        value={formatInput(value)}
        suffix={<ClockCircleOutlined className="text-[rgba(0,0,0,0.45)]" />}
        onClick={() => setOpen(true)}
      />
    </Popover>
  );
}
