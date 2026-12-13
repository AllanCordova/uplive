# frozen_string_literal: true

module Nutrition
  module StarterFoods
    module_function

    def ensure_for!(user_id:)
      existing_names = Food.where(user_id:).pluck(:name).to_set { |name| name.downcase.strip }
      StarterFoodCatalog::ITEMS.each do |item|
        next if existing_names.include?(item[:name].downcase)

        Food.create!(
          user_id:,
          name: item[:name],
          serving_size: item[:serving_size],
          serving_unit: item[:serving_unit],
          calories: item[:calories],
          protein_g: item[:protein_g],
          carbs_g: item[:carbs_g],
          fat_g: item[:fat_g],
          source: "starter"
        )
      end
    end
  end
end
