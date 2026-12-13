# frozen_string_literal: true

module Nutrition
  # Curated TACO-inspired everyday staple foods (clean baseline values).
  module StarterFoodCatalog
    ITEMS = [
      { name: "Cooked White Rice", serving_size: 100, serving_unit: "g", calories: 128, protein_g: 2.5, carbs_g: 28.1, fat_g: 0.2 },
      { name: "Cooked Brown Rice", serving_size: 100, serving_unit: "g", calories: 124, protein_g: 2.6, carbs_g: 25.8, fat_g: 1.0 },
      { name: "Cooked Carioca Beans", serving_size: 100, serving_unit: "g", calories: 76, protein_g: 4.8, carbs_g: 13.6, fat_g: 0.5 },
      { name: "Cooked Black Beans", serving_size: 100, serving_unit: "g", calories: 77, protein_g: 4.5, carbs_g: 14.0, fat_g: 0.5 },
      { name: "Grilled Chicken Breast", serving_size: 100, serving_unit: "g", calories: 159, protein_g: 32.0, carbs_g: 0.0, fat_g: 2.5 },
      { name: "Lean Ground Beef (Cooked)", serving_size: 100, serving_unit: "g", calories: 219, protein_g: 35.9, carbs_g: 0.0, fat_g: 7.3 },
      { name: "Tilapia Fillet (Grilled)", serving_size: 100, serving_unit: "g", calories: 128, protein_g: 26.2, carbs_g: 0.0, fat_g: 2.7 },
      { name: "Salmon Fillet (Grilled)", serving_size: 100, serving_unit: "g", calories: 243, protein_g: 26.1, carbs_g: 0.0, fat_g: 14.5 },
      { name: "Whole Egg", serving_size: 1, serving_unit: "unit", calories: 72, protein_g: 6.3, carbs_g: 0.4, fat_g: 4.8 },
      { name: "Egg White", serving_size: 1, serving_unit: "unit", calories: 17, protein_g: 3.6, carbs_g: 0.2, fat_g: 0.1 },
      { name: "Whey Protein Concentrate", serving_size: 30, serving_unit: "g", calories: 120, protein_g: 24.0, carbs_g: 3.0, fat_g: 1.5 },
      { name: "Rolled Oats", serving_size: 100, serving_unit: "g", calories: 394, protein_g: 13.9, carbs_g: 66.6, fat_g: 8.5 },
      { name: "French Bread Roll", serving_size: 50, serving_unit: "g", calories: 150, protein_g: 4.0, carbs_g: 29.3, fat_g: 1.6 },
      { name: "Whole Wheat Bread", serving_size: 50, serving_unit: "g", calories: 127, protein_g: 4.7, carbs_g: 25.0, fat_g: 1.8 },
      { name: "Tapioca Gum", serving_size: 100, serving_unit: "g", calories: 240, protein_g: 0.0, carbs_g: 60.0, fat_g: 0.0 },
      { name: "Cooked Sweet Potato", serving_size: 100, serving_unit: "g", calories: 77, protein_g: 0.6, carbs_g: 18.4, fat_g: 0.1 },
      { name: "Boiled Potato", serving_size: 100, serving_unit: "g", calories: 52, protein_g: 1.2, carbs_g: 11.9, fat_g: 0.0 },
      { name: "Cooked Pasta", serving_size: 100, serving_unit: "g", calories: 131, protein_g: 5.0, carbs_g: 25.0, fat_g: 1.1 },
      { name: "Banana (Prata)", serving_size: 100, serving_unit: "g", calories: 98, protein_g: 1.3, carbs_g: 26.0, fat_g: 0.1 },
      { name: "Apple", serving_size: 100, serving_unit: "g", calories: 56, protein_g: 0.3, carbs_g: 15.2, fat_g: 0.0 },
      { name: "Avocado", serving_size: 100, serving_unit: "g", calories: 96, protein_g: 1.2, carbs_g: 6.0, fat_g: 8.4 },
      { name: "Whole Milk", serving_size: 200, serving_unit: "ml", calories: 122, protein_g: 6.4, carbs_g: 9.6, fat_g: 6.4 },
      { name: "Skim Milk", serving_size: 200, serving_unit: "ml", calories: 70, protein_g: 6.8, carbs_g: 10.0, fat_g: 0.2 },
      { name: "Plain Natural Yogurt", serving_size: 170, serving_unit: "g", calories: 102, protein_g: 6.8, carbs_g: 8.5, fat_g: 4.5 },
      { name: "Peanut Butter (Unsweetened)", serving_size: 15, serving_unit: "g", calories: 90, protein_g: 4.0, carbs_g: 3.0, fat_g: 7.5 },
      { name: "Extra Virgin Olive Oil", serving_size: 10, serving_unit: "ml", calories: 88, protein_g: 0.0, carbs_g: 0.0, fat_g: 10.0 }
    ].freeze
  end
end
