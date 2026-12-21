# frozen_string_literal: true

module Objectives
  NutritionApplyResult = Data.define(:calories_target, :saved_meals)

  class ApplyNutritionPlan
    def initialize(update_settings:, upsert_weight:, update_goal:, list_foods:, create_food:, list_saved_meals:, create_saved_meal:)
      @update_settings = update_settings
      @upsert_weight = upsert_weight
      @update_goal = update_goal
      @list_foods = list_foods
      @create_food = create_food
      @list_saved_meals = list_saved_meals
      @create_saved_meal = create_saved_meal
    end

    def call(user_id:, today:, body:, nutrition:)
      plan = NutritionPlan.build(body:, nutrition:)
      @update_settings.call(user_id:, **plan[:settings])
      @upsert_weight.call(user_id:, occurred_on: today, weight_kg: plan[:weight_kg])
      @update_goal.call(user_id:, **plan[:goal])
      ids = ensure_foods(user_id, plan[:foods])
      NutritionApplyResult.new(plan[:goal][:calories_target], ensure_meals(user_id, plan[:meals], ids))
    end

    private

    def ensure_foods(user_id, foods)
      existing = @list_foods.call(user_id:).index_by(&:external_id)
      foods.each_with_object({}) do |attrs, ids|
        slug = attrs[:external_id].to_s.delete_prefix("staple:")
        ids[slug] = existing[attrs[:external_id]]&.id || @create_food.call(user_id:, **attrs).id
      end
    end

    def ensure_meals(user_id, meals, food_ids)
      existing = @list_saved_meals.call(user_id:).map { |meal| meal.name.downcase }
      meals.filter_map do |meal|
        next if existing.include?(meal[:name].downcase)

        items = meal[:items].filter_map { |item| meal_item(item, food_ids) }
        next if items.empty?

        @create_saved_meal.call(user_id:, name: meal[:name], notes: "Set up from your goals.", items:)
        meal[:name]
      end
    end

    def meal_item(item, food_ids)
      food_id = food_ids[item[:slug]]
      return if food_id.nil?

      { food_id:, quantity: item[:quantity] }
    end
  end
end
