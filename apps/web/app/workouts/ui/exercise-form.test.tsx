import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AppProviders } from "../../theme/app-providers";
import type { Exercise } from "../domain/workout";
import { ExerciseForm } from "./exercise-form";

describe("ExerciseForm", () => {
  it("shows a validation error when name is empty and skips submit", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(
      <AppProviders>
        <ExerciseForm onSubmit={onSubmit} />
      </AppProviders>,
    );

    await user.click(screen.getByRole("button", { name: "Create exercise" }));

    expect(await screen.findByText("Name is required")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("rejects an invalid gif_url and skips submit", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(
      <AppProviders>
        <ExerciseForm onSubmit={onSubmit} />
      </AppProviders>,
    );

    await user.type(screen.getByLabelText("Name"), "Bulgarian Split Squat");
    await user.type(screen.getByLabelText("Demo GIF / image URL"), "not-a-url");
    await user.click(screen.getByRole("button", { name: "Create exercise" }));

    expect(await screen.findByText("Enter a valid http(s) URL")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("submits parsed fields for a valid custom exercise", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(
      <AppProviders>
        <ExerciseForm onSubmit={onSubmit} />
      </AppProviders>,
    );

    await user.type(screen.getByLabelText("Name"), "  Bulgarian Split Squat  ");
    await user.click(screen.getByText("Cardio"));
    expect(screen.getByRole("switch", { name: /allow distance tracking/i })).toBeChecked();
    await user.type(screen.getByLabelText("Description"), "  Keep torso upright.  ");
    await user.type(
      screen.getByLabelText("Demo GIF / image URL"),
      "https://example.com/split-squat.gif",
    );
    await user.click(screen.getByRole("button", { name: "Create exercise" }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        name: "Bulgarian Split Squat",
        activity_kind: "cardio",
        measure_kind: "intensity_duration",
        muscle_group: "other",
        supports_distance: true,
        description: "Keep torso upright.",
        gif_url: "https://example.com/split-squat.gif",
      });
    });
  });

  it("prefills and submits updated fields in edit mode", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const existing: Exercise = {
      id: 42,
      name: "Tempo Run",
      measure_kind: "intensity_duration",
      activity_kind: "cardio",
      muscle_group: "legs",
      description: "Steady pace",
      gif_url: "https://example.com/tempo.gif",
      supports_distance: true,
      custom: true,
      archived: false,
      created_at: "2026-12-11T00:00:00Z",
      updated_at: "2026-12-11T00:00:00Z",
    };

    render(
      <AppProviders>
        <ExerciseForm initial={existing} submitLabel="Save changes" onSubmit={onSubmit} />
      </AppProviders>,
    );

    const nameInput = screen.getByLabelText("Name");
    expect(nameInput).toHaveValue("Tempo Run");
    await user.clear(nameInput);
    await user.type(nameInput, "Threshold Run");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        name: "Threshold Run",
        activity_kind: "cardio",
        measure_kind: "intensity_duration",
        muscle_group: "legs",
        supports_distance: true,
        description: "Steady pace",
        gif_url: "https://example.com/tempo.gif",
      });
    });
  });
});
