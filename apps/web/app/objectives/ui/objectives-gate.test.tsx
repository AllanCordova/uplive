import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AppProviders } from "../../theme/app-providers";
import { emptyAnswers, type ObjectiveStatus } from "../domain/objective";
import type { ObjectiveGateway } from "../domain/objective-gateway";
import { ObjectivesGate } from "./objectives-gate";

function gatewayFor(status: ObjectiveStatus): ObjectiveGateway {
  return {
    show: async () => ({ status, answers: emptyAnswers() }),
    save: vi.fn(async (draft) => ({
      status: draft.status ?? status,
      answers: draft.answers ?? emptyAnswers(),
    })),
    apply: vi.fn(),
  };
}

function renderGate(gateway: ObjectiveGateway) {
  return render(
    <AppProviders>
      <ObjectivesGate gateway={gateway} />
    </AppProviders>,
  );
}

describe("ObjectivesGate", () => {
  it("opens the questionnaire for a pending profile", async () => {
    renderGate(gatewayFor("pending"));

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("What do you want to get better at?")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Set your goals" })).not.toBeInTheDocument();
  });

  it("keeps a floating button after Not now", async () => {
    const user = userEvent.setup();
    renderGate(gatewayFor("pending"));

    await user.click(await screen.findByRole("button", { name: "Not now" }));

    expect(await screen.findByRole("button", { name: "Set your goals" })).toBeInTheDocument();
  });

  it("opens from the button when dismissed and shows nothing when completed", async () => {
    const user = userEvent.setup();
    const dismissed = renderGate(gatewayFor("dismissed"));

    await user.click(await screen.findByRole("button", { name: "Set your goals" }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    dismissed.unmount();

    const show = vi.fn(async () => ({ status: "completed" as const, answers: emptyAnswers() }));
    renderGate({ show, save: vi.fn(), apply: vi.fn() });
    await waitFor(() => expect(show).toHaveBeenCalled());
    expect(screen.queryByRole("button", { name: "Set your goals" })).not.toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
