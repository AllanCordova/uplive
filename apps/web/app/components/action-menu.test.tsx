import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AppProviders } from "../theme/app-providers";
import { ActionMenu } from "./action-menu";

describe("ActionMenu", () => {
  it("opens the menu, triggers standard actions, and confirms destructive actions", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    render(
      <AppProviders>
        <ActionMenu
          ariaLabel="Row options"
          items={[
            { key: "edit", label: "Edit item", onClick: onEdit },
            {
              key: "delete",
              label: "Delete item",
              danger: true,
              confirm: { title: "Delete this item?", okText: "Remove" },
              onClick: onDelete,
            },
          ]}
        />
      </AppProviders>,
    );

    await user.click(screen.getByRole("button", { name: "Row options" }));
    await user.click(await screen.findByText("Edit item"));
    expect(onEdit).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Row options" }));
    await user.click(await screen.findByText("Delete item"));
    expect(onDelete).not.toHaveBeenCalled();

    await user.click(await screen.findByRole("button", { name: "Remove" }));
    await waitFor(() => {
      expect(onDelete).toHaveBeenCalledTimes(1);
    });
  });
});
