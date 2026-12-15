# frozen_string_literal: true

class BodyWeightLog < ApplicationRecord
  belongs_to :user

  validates :occurred_on, presence: true, uniqueness: { scope: :user_id }
  validates :weight_kg, numericality: { greater_than: 20, less_than_or_equal_to: 400 }
  validates :notes, length: { maximum: 300 }, allow_nil: true

  scope :chronological, -> { order(occurred_on: :asc, id: :asc) }
end
