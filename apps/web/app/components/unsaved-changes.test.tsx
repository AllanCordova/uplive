import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { AppProviders } from "../theme/app-providers";
import { UnsavedChangesModal } from "./unsaved-changes";
import { useUnsavedChanges } from "./use-unsaved-changes";

function Editor({ onLeave, onSave }: { onLeave: () => void; onSave: () => Promise<void> }) {
  const leave = useUnsavedChanges();
  const [name, setName] = useState("");

  return (
    <>
      <label>
        Name
        <input
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            leave.touch();
          }}
        />
      </label>
      <button type="button" onClick={() => leave.requestLeave(onLeave)}>
        Back
      </button>
      <UnsavedChangesModal
        open={leave.open}
        onKeep={leave.keepEditing}
        onDiscard={leave.discard}
        onSave={() => void leave.saveAndLeave(onSave)}
      />
    </>
  );
}

function renderEditor(onLeave: () => void, onSave: () => Promise<void> = vi.fn().mockResolvedValue(undefined)) {
  const router = createMemoryRouter(
    [
      { path: "/", element: <Editor onLeave={onLeave} onSave={onSave} /> },
      { path: "/away", element: <p>Away</p> },
    ],
    { initialEntries: ["/"] },
  );
  render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  );
  return { onSave };
}

describe("unsaved changes", () => {
  it("leaves immediately when nothing changed", async () => {
    const user = userEvent.setup();
    const onLeave = vi.fn();
    renderEditor(onLeave);

    await user.click(screen.getByRole("button", { name: "Back" }));

    expect(onLeave).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog", { name: "Save changes?" })).not.toBeInTheDocument();
  });

  it("asks to discard, save, or keep editing", async () => {
    const user = userEvent.setup();
    const onLeave = vi.fn();
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderEditor(onLeave, onSave);

    await user.type(screen.getByRole("textbox", { name: "Name" }), "Legs");
    await user.click(screen.getByRole("button", { name: "Back" }));

    expect(await screen.findByRole("dialog", { name: "Save changes?" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Keep editing" }));
    expect(onLeave).not.toHaveBeenCalled();
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Legs");

    await user.click(screen.getByRole("button", { name: "Back" }));
    await user.click(await screen.findByRole("button", { name: "Don't save" }));
    expect(onLeave).toHaveBeenCalledOnce();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("saves and then leaves", async () => {
    const user = userEvent.setup();
    const onLeave = vi.fn();
    const onSave = vi.fn().mockResolvedValue(undefined);
    renderEditor(onLeave, onSave);

    await user.type(screen.getByRole("textbox", { name: "Name" }), "Legs");
    await user.click(screen.getByRole("button", { name: "Back" }));
    await user.click(await screen.findByRole("button", { name: "Save" }));

    expect(onSave).toHaveBeenCalledOnce();
    expect(onLeave).not.toHaveBeenCalled();
  });
});
