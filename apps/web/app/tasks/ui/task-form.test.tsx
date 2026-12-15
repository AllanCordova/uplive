import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AppProviders } from "../../theme/app-providers";
import { TaskForm } from "./task-form";

function renderForm(
  onSubmit = vi.fn().mockResolvedValue(undefined),
  props: { submitLabel?: string } = {},
) {
  return {
    onSubmit,
    ...render(
      <AppProviders>
        <TaskForm submitLabel={props.submitLabel ?? "Create"} onSubmit={onSubmit} />
      </AppProviders>,
    ),
  };
}

describe("TaskForm", () => {
  it("submits title and optional description with planner defaults", async () => {
    const user = userEvent.setup();
    const { onSubmit } = renderForm();

    await user.type(screen.getByPlaceholderText("What needs doing?"), "Buy milk");
    await user.type(screen.getByPlaceholderText("Optional details"), "2 liters");
    await user.click(screen.getByRole("button", { name: "Create" }));

    expect(onSubmit).toHaveBeenCalledWith({
      title: "Buy milk",
      description: "2 liters",
      due_at: null,
      priority: "none",
      starred: false,
      color: "none",
    });
  });

  it("shows zod errors with invalid title and skips submit", async () => {
    const user = userEvent.setup();
    const { onSubmit } = renderForm();

    await user.click(screen.getByRole("button", { name: "Create" }));

    expect(await screen.findByText("Title is required")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
