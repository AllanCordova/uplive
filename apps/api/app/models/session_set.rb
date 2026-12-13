class SessionSet < ApplicationRecord
  belongs_to :session_exercise

  validates :position, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
  validates :weight, numericality: { greater_than_or_equal_to: 0 }, allow_nil: true
  validates :reps, numericality: { only_integer: true, greater_than: 0 }, allow_nil: true
  validates :duration_seconds, numericality: { only_integer: true, greater_than: 0 }, allow_nil: true
  validates :distance_km, numericality: { greater_than: 0 }, allow_nil: true
  validates :intensity, numericality: { only_integer: true, in: 1..10 }, allow_nil: true
end
