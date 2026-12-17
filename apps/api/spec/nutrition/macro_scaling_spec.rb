# frozen_string_literal: true

require "rails_helper"

RSpec.describe Nutrition::MacroScaling do
  FoodDouble = Struct.new(:id, :name, :serving_size, :serving_unit, :calories, :protein_g, :carbs_g, :fat_g, keyword_init: true)

  describe ".scale_food" do
    it "scales calories and macros proportionally to quantity" do
      chicken = FoodDouble.new(
        id: 1, name: "Grilled Chicken Breast", serving_size: 100.0, serving_unit: "g",
        calories: 159.0, protein_g: 32.0, carbs_g: 0.0, fat_g: 2.5
      )

      scaled = described_class.scale_food(food: chicken, quantity: 150)

      expect(scaled).to eq(calories: 238.5, protein_g: 48.0, carbs_g: 0.0, fat_g: 3.8)
    end

    it "rejects zero or negative quantity" do
      food = FoodDouble.new(serving_size: 100, calories: 100, protein_g: 10, carbs_g: 10, fat_g: 2)

      expect { described_class.scale_food(food:, quantity: 0) }.to raise_error(Nutrition::ValidationError)
    end
  end

  describe Nutrition::SearchExternalFoods do
    it "queries the local catalog repository with the trimmed term, group, and result limit" do
      catalog_repo = instance_double(Nutrition::ActiveRecordCatalogFoodRepository)
      item = Nutrition::ExternalFoodEntity.new(
        external_id: "789", name: "Greek Yogurt", brand: "Brand",
        image_url: "https://images.openfoodfacts.org/sample.jpg",
        serving_size: 100.0, serving_unit: "g", calories: 90.0,
        protein_g: 9.0, carbs_g: 6.0, fat_g: 3.0
      )
      allow(catalog_repo).to receive(:search).with(query: "a", group: nil, limit: 80).and_return([ item ])
      allow(catalog_repo).to receive(:search).with(query: "yogurt", group: nil, limit: 80).and_return([ item ])
      allow(catalog_repo).to receive(:search).with(query: "", group: nil, limit: 80).and_return([ item ])

      use_case = described_class.new(catalog_repository: catalog_repo)
      expect(use_case.call(query: "a")).to eq([ item ])
      expect(use_case.call(query: "")).to eq([ item ])
      expect(use_case.call(query: "  yogurt ")).to eq([ item ])
    end
  end
end
