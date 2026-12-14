# frozen_string_literal: true

class SavedMealItem < ApplicationRecord
  belongs_to :saved_meal
  belongs_to :food, optional: true

  validates :name, presence: true, length: { maximum: 160 }
  validates :unit, presence: true, length: { maximum: 24 }
  validates :quantity, numericality: { greater_than: 0 }
  validates :calories, :protein_g, :carbs_g, :fat_g, numericality: { greater_than_or_equal_to: 0 }
  validates :position, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
end
