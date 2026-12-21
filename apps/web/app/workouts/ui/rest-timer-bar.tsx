import {
  ClockCircleOutlined,
  MinusOutlined,
  PauseCircleOutlined,
  PlayCircleOutlined,
  ReloadOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { Button, Flex, Progress, Typography } from "antd";
import {
  REST_PRESETS,
  REST_STEP_SECONDS,
  formatCountdown,
  getRemainingSeconds,
  isTimerFinished,
  type RestTimerState,
} from "../domain/rest-timer";

type RestTimerBarProps = {
  timer: RestTimerState;
  nowMs: number;
  disabled: boolean;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onAdjust: (deltaSeconds: number) => void;
  onSelectPreset: (seconds: number) => void;
};

export function RestTimerBar({
  timer,
  nowMs,
  disabled,
  onStart,
  onPause,
  onResume,
  onReset,
  onAdjust,
  onSelectPreset,
}: RestTimerBarProps) {
  const remaining = getRemainingSeconds(timer, nowMs);
  const finished = isTimerFinished(timer, nowMs);
  const elapsedPct =
    timer.status === "idle"
      ? 0
      : Math.min(100, Math.round(((timer.durationSeconds - remaining) / timer.durationSeconds) * 100));

  const statusLabel = finished
    ? "Rest complete"
    : timer.status === "running"
      ? "Resting"
      : timer.status === "paused"
        ? "Paused"
        : "Rest timer";

  return (
    <div
      className={`rounded-xl border p-3 sm:px-4 ${
        finished
          ? "border-emerald-300 bg-emerald-50/80"
          : timer.status === "running"
            ? "border-[#8a6232]/35 bg-[#f6efe2]/70"
            : "border-slate-200/70 bg-slate-50/80"
      }`}
    >
      <Flex vertical gap={10}>
        <Flex align="center" justify="space-between" gap={12} wrap>
          <Flex align="center" gap={8}>
            <ClockCircleOutlined className="text-base text-[#8a6232]" />
            <Typography.Text strong>{statusLabel}</Typography.Text>
            <Typography.Text
              strong
              className="!text-xl tabular-nums"
              aria-label="Rest countdown"
            >
              {formatCountdown(remaining)}
            </Typography.Text>
          </Flex>

          <Flex align="center" gap={6} wrap className="gap-1.5">
            <Button
              size="small"
              icon={<MinusOutlined />}
              disabled={disabled}
              aria-label={`Subtract ${REST_STEP_SECONDS} seconds`}
              onClick={() => onAdjust(-REST_STEP_SECONDS)}
            >
              {REST_STEP_SECONDS}s
            </Button>
            <Button
              size="small"
              icon={<PlusOutlined />}
              disabled={disabled}
              aria-label={`Add ${REST_STEP_SECONDS} seconds`}
              onClick={() => onAdjust(REST_STEP_SECONDS)}
            >
              {REST_STEP_SECONDS}s
            </Button>
            {timer.status === "running" && !finished ? (
              <Button
                size="small"
                icon={<PauseCircleOutlined />}
                disabled={disabled}
                onClick={onPause}
              >
                Pause
              </Button>
            ) : timer.status === "paused" ? (
              <Button
                type="primary"
                size="small"
                icon={<PlayCircleOutlined />}
                disabled={disabled}
                onClick={onResume}
              >
                Resume
              </Button>
            ) : (
              <Button
                type="primary"
                size="small"
                icon={<PlayCircleOutlined />}
                disabled={disabled}
                onClick={onStart}
              >
                Start
              </Button>
            )}
            {timer.status !== "idle" ? (
              <Button
                size="small"
                icon={<ReloadOutlined />}
                disabled={disabled}
                onClick={onReset}
              >
                Reset
              </Button>
            ) : null}
          </Flex>
        </Flex>

        {timer.status !== "idle" ? (
          <Progress
            percent={elapsedPct}
            showInfo={false}
            size="small"
            status={finished ? "success" : "active"}
          />
        ) : null}

        <Flex align="center" gap={6} wrap className="gap-1.5">
          <Typography.Text type="secondary" className="!text-xs">
            Default rest:
          </Typography.Text>
          {REST_PRESETS.map((seconds) => (
            <Button
              key={seconds}
              size="small"
              type={timer.durationSeconds === seconds ? "primary" : "default"}
              ghost={timer.durationSeconds === seconds}
              disabled={disabled}
              onClick={() => onSelectPreset(seconds)}
            >
              {seconds}s
            </Button>
          ))}
        </Flex>
      </Flex>
    </div>
  );
}
