import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ExternalFoodSearch } from "./external-food-search";

const morango = {
  external_id: "staple:morango",
  name: "Morango",
  brand: null,
  serving_size: 100,
  serving_unit: "g" as const,
  calories: 30,
  protein_g: 0.9,
  carbs_g: 6.8,
  fat_g: 0.3,
  image_url: null,
};

describe("catalog search", () => {
  it("searches while typing and filters by fruit", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn().mockResolvedValue([morango]);

    render(<ExternalFoodSearch onSearch={onSearch} onImport={vi.fn()} />);

    await waitFor(() => expect(onSearch).toHaveBeenCalledWith(""));

    await user.type(screen.getByRole("textbox"), "mor");
    await waitFor(() => expect(onSearch).toHaveBeenCalledWith("mor"));

    await user.click(screen.getByRole("button", { name: "Fruits" }));
    await waitFor(() => expect(onSearch).toHaveBeenCalledWith("mor", "fruit"));
    expect(await screen.findByText("Morango")).toBeInTheDocument();
  });
});
