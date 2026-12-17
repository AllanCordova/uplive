# frozen_string_literal: true

require "rails_helper"

RSpec.describe Objectives::CalorieTargets do
  it "matches the Mifflin estimate used by the nutrition helper" do
    goal = described_class.estimate(
      sex: "male", age_years: 30, weight_kg: 80, height_cm: 180,
      activity: "moderate", direction: "maintain"
    )

    expect(goal).to include(
      calories_target: 2760,
      protein_target_g: 207,
      fat_target_g: 92,
      carbs_target_g: 276,
      goal_direction: "maintain",
      weekly_rate_kg: 0.0
    )
  end
end

RSpec.describe Objectives::MealPlan do
  def names_for(pattern:, avoid: [], meals: 3)
    described_class.build(calorie_target: 2200, pattern:, avoid:, meals:).flat_map { |meal| meal[:items].map { |item| item[:name] } }
  end

  it "replaces meat for a vegan day and drops lactose" do
    vegan = names_for(pattern: "vegan")
    lactose_free = names_for(pattern: "omnivore", avoid: [ "lactose" ])

    expect(vegan).to include("Lentilha, cozida")
    expect(vegan).not_to include("Frango, peito, grelhado", "Leite integral", "Ovo, cozido")
    expect(lactose_free).not_to include("Leite integral")
    expect(lactose_free).to include("Frango, peito, grelhado")
  end

  it "scales the day toward the calorie target and adds a snack" do
    meals = described_class.build(calorie_target: 2200, pattern: "omnivore", avoid: [], meals: 4)
    total = meals.sum { |meal| meal[:items].sum { |item| item[:calories] } }

    expect(meals.map { |meal| meal[:name] }).to eq([ "Breakfast", "Lunch", "Dinner", "Snack" ])
    expect(total).to be_within(40).of(2200)
  end
end
