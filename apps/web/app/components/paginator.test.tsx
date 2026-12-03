import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AppProviders } from "../theme/app-providers";
import { Paginator } from "./paginator";

describe("Paginator", () => {
  it("shows range and moves pages", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    render(
      <AppProviders>
        <Paginator
          page={1}
          pageSize={25}
          total={50}
          onPageChange={onPageChange}
        />
      </AppProviders>,
    );

    expect(
      screen.getByText((_, element) => element?.textContent === "Showing 1–25 of 50"),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Page 2" }));
    expect(onPageChange).toHaveBeenCalled();
    expect(onPageChange.mock.calls[0][0]).toBe(2);
  });
});
