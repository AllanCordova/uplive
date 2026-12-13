class MealEntry < ApplicationRecord
  MEAL_SLOTS = %w[breakfast lunch dinner snacks].freeze

  belongs_to :user
  belongs_to :food, optional: true

  validates :occurred_on, presence: true
  validates :meal_slot, inclusion: { in: MEAL_SLOTS }
  validates :name, presence: true, length: { maximum: 140 }
  validates :quantity, numericality: { greater_than: 0 }
  validates :unit, presence: true, length: { maximum: 32 }
  validates :calories, :protein_g, :carbs_g, :fat_g, numericality: { greater_than_or_equal_to: 0 }

  before_create :assign_next_position

  scope :for_day, ->(date) { where(occurred_on: date).order(:position, :id) }

  private

  def assign_next_position
    max_pos = MealEntry.where(user_id:, occurred_on:, meal_slot:).maximum(:position)
    self.position = (max_pos || -1) + 1
  end
end
