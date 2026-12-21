import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { AppProviders } from "../../theme/app-providers";
import { MobileTabBar } from "./mobile-tab-bar";

function renderAt(path: string, onSignOut?: () => void) {
  return render(
    <AppProviders>
      <MemoryRouter initialEntries={[path]}>
        <MobileTabBar userName="Allan" onSignOut={onSignOut} />
      </MemoryRouter>
    </AppProviders>,
  );
}

describe("MobileTabBar", () => {
  it("renders four primary tabs plus the More menu button", () => {
    renderAt("/");

    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Habits" })).toHaveAttribute("href", "/habits");
    expect(screen.getByRole("link", { name: "Workouts" })).toHaveAttribute("href", "/workouts");
    expect(screen.getByRole("link", { name: "Nutrition" })).toHaveAttribute("href", "/nutrition");
    expect(screen.getByRole("button", { name: "More" })).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
  });

  it("opens the More drawer with nested Schedule, Workout, Account, and Sign out actions", async () => {
    const user = userEvent.setup();
    const onSignOut = vi.fn();
    renderAt("/", onSignOut);

    await user.click(screen.getByRole("button", { name: "More" }));

    expect(screen.getByRole("link", { name: /Schedule/i })).toHaveAttribute("href", "/schedule");
    expect(screen.getByRole("link", { name: /Exercise library/i })).toHaveAttribute("href", "/workouts/exercises");
    expect(screen.getByRole("link", { name: /Session history/i })).toHaveAttribute("href", "/workouts/history");
    expect(screen.getByRole("link", { name: /Settings/i })).toHaveAttribute("href", "/settings");
    expect(screen.queryByRole("link", { name: /^Personal information/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Profile & security/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^Teacher/i })).not.toBeInTheDocument();
    expect(document.querySelector('a[href="/settings/personal-information"]')).toBeNull();
    expect(document.querySelector('a[href="/profile"]')).toBeNull();

    await user.click(screen.getByRole("button", { name: /Sign out/i }));
    expect(onSignOut).toHaveBeenCalledTimes(1);
  });

  it("highlights Workouts on nested workout routes", () => {
    renderAt("/workouts/routines/9");

    expect(screen.getByRole("link", { name: "Workouts" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Home" })).not.toHaveAttribute("aria-current");
  });

  it("highlights Nutrition on nutrition routes", () => {
    renderAt("/nutrition");

    expect(screen.getByRole("link", { name: "Nutrition" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Home" })).not.toHaveAttribute("aria-current");
  });

  it("marks More active on nested routes such as Schedule, Profile, and Settings", () => {
    for (const path of ["/schedule", "/profile", "/settings"]) {
      const { unmount } = renderAt(path);
      expect(screen.getByRole("link", { name: "Workouts" })).not.toHaveAttribute("aria-current");
      expect(screen.getByRole("button", { name: "More" }).querySelector("span:last-child")).toHaveClass(
        "text-[#e0c17a]",
      );
      unmount();
    }
  });
});
