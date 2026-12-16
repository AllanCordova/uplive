import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { AppProviders } from "../../theme/app-providers";
import { IntensitySelect } from "./intensity-select";

function IntensitySelectHarness({
  initial = null,
  disabled = false,
  onChange = vi.fn(),
}: {
  initial?: number | null;
  disabled?: boolean;
  onChange?: (value: number | null) => void;
}) {
  const [value, setValue] = useState<number | null>(initial);

  return (
    <AppProviders>
      <IntensitySelect
        size="large"
        disabled={disabled}
        value={value}
        onChange={(next) => {
          setValue(next);
          onChange(next);
        }}
      />
    </AppProviders>
  );
}

describe("IntensitySelect", () => {
  it("stays untinted when no intensity is selected", () => {
    const { container } = render(<IntensitySelectHarness initial={null} />);
    const root = container.querySelector(".ant-select");

    expect(root).not.toBeNull();
    expect(root).not.toHaveClass("intensity-select--tinted");
    expect(root).not.toHaveAttribute("data-intensity-level");
  });

  it("tints the entire select input with the selected intensity level variables", () => {
    const { container } = render(<IntensitySelectHarness initial={6} />);
    const root = container.querySelector(".ant-select") as HTMLElement | null;

    expect(root).toHaveClass("intensity-select", "intensity-select--tinted");
    expect(root).toHaveAttribute("data-intensity-level", "moderate");
    expect(root?.style.getPropertyValue("--intensity-bg")).toBe("#fef3c7");
    expect(root?.style.getPropertyValue("--intensity-border")).toBe("#fbbf24");
    expect(root?.style.getPropertyValue("--intensity-color")).toBe("#b45309");
    expect(root?.style.getPropertyValue("--intensity-dot")).toBe("#d97706");
  });

  it("updates the unified input color when selecting a different intensity", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(<IntensitySelectHarness initial={6} onChange={onChange} />);

    await user.click(screen.getByRole("combobox", { name: "Intensity" }));
    await user.click(await screen.findByText("Hard"));

    expect(onChange).toHaveBeenCalledWith(8);
    const root = container.querySelector(".ant-select") as HTMLElement | null;
    expect(root).toHaveAttribute("data-intensity-level", "hard");
    expect(root?.style.getPropertyValue("--intensity-bg")).toBe("#ffedd5");
    expect(root?.style.getPropertyValue("--intensity-border")).toBe("#fb923c");
    expect(root?.style.getPropertyValue("--intensity-color")).toBe("#c2410c");
  });

  it("preserves the unified intensity color when disabled", () => {
    const { container } = render(<IntensitySelectHarness initial={6} disabled />);
    const root = container.querySelector(".ant-select") as HTMLElement | null;

    expect(root).toHaveClass("ant-select-disabled", "intensity-select", "intensity-select--tinted");
    expect(root?.style.getPropertyValue("--intensity-bg")).toBe("#fef3c7");
    expect(root?.style.getPropertyValue("--intensity-border")).toBe("#fbbf24");
    expect(root?.style.getPropertyValue("--intensity-color")).toBe("#b45309");
  });
});
