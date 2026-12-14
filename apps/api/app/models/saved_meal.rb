# frozen_string_literal: true

class SavedMeal < ApplicationRecord
  belongs_to :user
  has_many :saved_meal_items, -> { order(:position, :id) }, dependent: :destroy

  validates :name, presence: true, length: { maximum: 120 }
  validates :default_servings, numericality: { greater_than: 0 }

  scope :ordered, -> { order(Arel.sql("LOWER(name) ASC"), :id) }
end
