import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { renderWithRouter } from "../../test/render-with-router";
import { NutritionDiaryView } from "./nutrition-diary-view";
import { initialDiary, makeDiaryServices, sampleFoods } from "./nutrition-diary-view-fixtures";

describe("NutritionDiaryView", () => {
  it("shows daily macro summary and logs a food into Breakfast", async () => {
    const user = userEvent.setup();
    const services = makeDiaryServices();

    renderWithRouter(
      <NutritionDiaryView
        initialDiary={initialDiary}
        initialFoods={sampleFoods}
        todayIso="2026-12-13"
        services={services}
      />,
    );

    expect(screen.getByText("1682 kcal remaining")).toBeInTheDocument();
    expect(screen.getByText("1682 kcal deficit")).toBeInTheDocument();
    expect(screen.getByText("Eaten 318 · target 2000")).toBeInTheDocument();
    expect(screen.getByText("Grilled Chicken Breast")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Grilled Chicken Breast" })).toHaveAttribute(
      "src",
      "https://images.openfoodfacts.org/chicken.jpg",
    );

    await user.click(screen.getByRole("button", { name: "Add to Breakfast" }));
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("tab", { name: "My foods" }));
    await user.click(within(dialog).getByRole("button", { name: /Grilled Chicken Breast/i }));
    await user.click(within(dialog).getByRole("button", { name: "Add to Breakfast" }));

    await waitFor(() => {
      expect(services.createEntry).toHaveBeenCalledWith({
        food_id: 1,
        occurred_on: "2026-12-13",
        meal_slot: "breakfast",
        quantity: 100,
      });
    });
  });

  it("copies previous day entries when Copy previous day is clicked", async () => {
    const user = userEvent.setup();
    const services = makeDiaryServices();

    renderWithRouter(
      <NutritionDiaryView
        initialDiary={initialDiary}
        initialFoods={sampleFoods}
        todayIso="2026-12-13"
        services={services}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Copy previous day/i }));

    await waitFor(() => {
      expect(services.copyEntries).toHaveBeenCalledWith("2026-12-12", "2026-12-13", undefined);
    });
  });

  it("browses Open Food Facts with images in Food library and saves a product", async () => {
    const user = userEvent.setup();
    const services = makeDiaryServices();
    const offFood = {
      external_id: "7896051166412", name: "Whey Chocolate", brand: "Growth",
      serving_size: 100, serving_unit: "g" as const,
      calories: 400, protein_g: 80, carbs_g: 10, fat_g: 4,
      image_url: "https://images.openfoodfacts.org/images/products/789/front.jpg",
    };
    vi.mocked(services.searchExternalFoods).mockResolvedValue([offFood]);
    vi.mocked(services.createFood).mockResolvedValue({
      ...sampleFoods[0], id: 2, name: offFood.name, brand: offFood.brand,
      source: "open_food_facts", external_id: offFood.external_id, image_url: offFood.image_url,
    });

    renderWithRouter(
      <NutritionDiaryView
        initialDiary={initialDiary}
        initialFoods={sampleFoods}
        todayIso="2026-12-13"
        services={services}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Food library/i }));

    await waitFor(() => {
      expect(services.searchExternalFoods).toHaveBeenCalledWith("");
      expect(screen.getByText("Whey Chocolate")).toBeInTheDocument();
    });

    const image = screen.getByRole("img", { name: "Whey Chocolate" });
    expect(image).toHaveAttribute("src", offFood.image_url);

    await user.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => {
      expect(services.createFood).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Whey Chocolate",
          source: "open_food_facts",
          external_id: "7896051166412",
          image_url: offFood.image_url,
        }),
      );
    });
  });

  it("exposes header, meal-slot, and entry actions via mobile ... overflow menus", async () => {
    const user = userEvent.setup();
    const services = makeDiaryServices();

    renderWithRouter(
      <NutritionDiaryView
        initialDiary={initialDiary}
        initialFoods={sampleFoods}
        todayIso="2026-12-13"
        services={services}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Nutrition actions" }));
    const menuItems = await screen.findAllByRole("menuitem", { name: /Copy previous day/i });
    await user.click(menuItems[0]);

    await waitFor(() => {
      expect(services.copyEntries).toHaveBeenCalledWith("2026-12-12", "2026-12-13", undefined);
    });

    await user.click(screen.getByRole("button", { name: "More actions for Breakfast" }));
    await user.click(await screen.findByRole("menuitem", { name: /Copy yesterday/i }));

    await waitFor(() => {
      expect(services.copyEntries).toHaveBeenCalledWith("2026-12-12", "2026-12-13", "breakfast");
    });

    await user.click(screen.getByRole("button", { name: "Actions for Grilled Chicken Breast" }));
    await user.click(await screen.findByRole("menuitem", { name: /Remove entry/i }));
    await user.click(await screen.findByRole("button", { name: "Remove" }));

    await waitFor(() => {
      expect(services.deleteEntry).toHaveBeenCalledWith(10);
    });
  });
});
