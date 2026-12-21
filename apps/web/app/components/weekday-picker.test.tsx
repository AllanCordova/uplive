import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { WeekdayPicker } from "./weekday-picker";

describe("WeekdayPicker", () => {
  it("reflects pressed states and keeps toggled weekdays sorted", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    const { rerender } = render(<WeekdayPicker value={[1, 5]} onChange={onChange} />);

    expect(screen.getByRole("button", { name: "Mon" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Wed" })).toHaveAttribute("aria-pressed", "false");

    await user.click(screen.getByRole("button", { name: "Wed" }));
    expect(onChange).toHaveBeenCalledWith([1, 3, 5]);

    rerender(<WeekdayPicker value={[1, 3, 5]} onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: "Mon" }));
    expect(onChange).toHaveBeenCalledWith([3, 5]);
  });
});
