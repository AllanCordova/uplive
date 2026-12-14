import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AppProviders } from "../../theme/app-providers";
import type { MealEntry } from "../domain/nutrition";
import { EntryPortionModal } from "./entry-portion-modal";

const entry: MealEntry = {
  id: 42,
  food_id: 7,
  occurred_on: "2026-12-14",
  meal_slot: "lunch",
  name: "Pasta with Ground Beef",
  image_url: "https://images.openfoodfacts.org/pasta.jpg",
  quantity: 200,
  unit: "g",
  calories: 310,
  protein_g: 15,
  carbs_g: 38,
  fat_g: 10.4,
  position: 0,
  created_at: "2026-12-14T12:00:00Z",
  updated_at: "2026-12-14T12:00:00Z",
};

describe("EntryPortionModal", () => {
  it("updates live nutrition preview and saves the new portion quantity in place", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    render(
      <AppProviders>
        <EntryPortionModal entry={entry} onClose={onClose} onSave={onSave} />
      </AppProviders>,
    );

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("Pasta with Ground Beef")).toBeInTheDocument();
    expect(within(dialog).getByText("310 kcal")).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: "100 g" }));
    expect(within(dialog).getByText("155 kcal")).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: "Save portion" }));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith(entry, 100);
      expect(onClose).toHaveBeenCalled();
    });
  });
});
