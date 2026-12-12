class SessionExercise < ApplicationRecord
  belongs_to :workout_session
  belongs_to :exercise, optional: true
  has_many :session_sets, -> { order(:position, :id) }, dependent: :destroy, inverse_of: :session_exercise

  validates :exercise_name, presence: true
  validates :measure_kind, inclusion: { in: Exercise::MEASURE_KINDS }
end
