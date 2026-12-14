class Food < ApplicationRecord
  SOURCES = %w[starter custom open_food_facts].freeze
  SERVING_UNITS = %w[g ml unit].freeze

  belongs_to :user
  has_many :meal_entries, dependent: :nullify
  has_many :saved_meal_items, dependent: :nullify

  validates :name, presence: true, length: { maximum: 140 }
  validates :brand, length: { maximum: 100 }, allow_nil: true
  validates :serving_size, numericality: { greater_than: 0 }
  validates :serving_unit, inclusion: { in: SERVING_UNITS }
  validates :source, inclusion: { in: SOURCES }
  validates :calories, :protein_g, :carbs_g, :fat_g, numericality: { greater_than_or_equal_to: 0 }

  scope :active, -> { where(archived: false) }
  scope :ordered, -> { order(Arel.sql("LOWER(name) ASC"), :id) }
end
