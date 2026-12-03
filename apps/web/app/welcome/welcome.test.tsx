import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Welcome } from "./welcome";

vi.mock("./logo-dark.svg", () => ({ default: "logo-dark.svg" }));
vi.mock("./logo-light.svg", () => ({ default: "logo-light.svg" }));

describe("Welcome", () => {
  it("renders the next steps prompt", () => {
    render(<Welcome />);
    expect(screen.getByText("What's next?")).toBeInTheDocument();
  });
});
