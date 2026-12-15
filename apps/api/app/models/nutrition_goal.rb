class NutritionGoal < ApplicationRecord
  DIRECTIONS = %w[lose maintain gain].freeze

  belongs_to :user

  validates :calories_target, numericality: { only_integer: true, greater_than: 0, less_than_or_equal_to: 15_000 }
  validates :protein_target_g, numericality: { greater_than_or_equal_to: 0, less_than_or_equal_to: 1000 }
  validates :carbs_target_g, numericality: { greater_than_or_equal_to: 0, less_than_or_equal_to: 2000 }
  validates :fat_target_g, numericality: { greater_than_or_equal_to: 0, less_than_or_equal_to: 500 }
  validates :goal_direction, inclusion: { in: DIRECTIONS }
  validates :weekly_rate_kg, numericality: { greater_than_or_equal_to: 0, less_than_or_equal_to: 1.0 }
end
