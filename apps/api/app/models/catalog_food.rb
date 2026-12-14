# frozen_string_literal: true

class CatalogFood < ApplicationRecord
  validates :external_id, presence: true, uniqueness: true
  validates :name, presence: true, length: { maximum: 140 }
  validates :serving_size, numericality: { greater_than: 0 }
  validates :calories, :protein_g, :carbs_g, :fat_g, numericality: { greater_than_or_equal_to: 0 }
end
