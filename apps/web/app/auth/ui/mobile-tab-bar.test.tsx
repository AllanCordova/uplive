import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { AppProviders } from "../../theme/app-providers";
import { MobileTabBar } from "./mobile-tab-bar";

function renderAt(path: string) {
  return render(
    <AppProviders>
      <MemoryRouter initialEntries={[path]}>
        <MobileTabBar />
      </MemoryRouter>
    </AppProviders>,
  );
}

describe("MobileTabBar", () => {
  it("renders all six iOS navigation tabs with expected routes", () => {
    renderAt("/");

    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Schedule" })).toHaveAttribute("href", "/schedule");
    expect(screen.getByRole("link", { name: "Habits" })).toHaveAttribute("href", "/habits");
    expect(screen.getByRole("link", { name: "Workouts" })).toHaveAttribute("href", "/workouts");
    expect(screen.getByRole("link", { name: "Nutrition" })).toHaveAttribute("href", "/nutrition");
    expect(screen.getByRole("link", { name: "Profile" })).toHaveAttribute("href", "/profile");
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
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

  it("highlights Profile on profile and password routes", () => {
    renderAt("/profile");

    expect(screen.getByRole("link", { name: "Profile" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Workouts" })).not.toHaveAttribute("aria-current");
  });
});
