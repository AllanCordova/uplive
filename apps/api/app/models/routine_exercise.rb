class RoutineExercise < ApplicationRecord
  belongs_to :routine
  belongs_to :exercise

  validates :target_sets, numericality: { only_integer: true, greater_than: 0, less_than_or_equal_to: 20 }
  validates :target_reps, numericality: { only_integer: true, greater_than: 0 }, allow_nil: true
  validates :target_duration_seconds, numericality: { only_integer: true, greater_than: 0 }, allow_nil: true
  validates :target_distance_km, numericality: { greater_than: 0 }, allow_nil: true
  validates :target_intensity, numericality: { only_integer: true, in: 1..10 }, allow_nil: true
end
