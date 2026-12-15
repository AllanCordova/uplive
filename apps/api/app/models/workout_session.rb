class WorkoutSession < ApplicationRecord
  STATUSES = %w[in_progress completed cancelled].freeze

  belongs_to :user
  belongs_to :routine, optional: true
  belongs_to :linked_habit, class_name: "Habit", optional: true
  has_many :session_exercises, -> { order(:position, :id) }, dependent: :destroy, inverse_of: :workout_session

  validates :name, presence: true
  validates :status, inclusion: { in: STATUSES }
  validates :occurred_on, presence: true
  validates :started_at, presence: true

  scope :ordered, -> { order(occurred_on: :desc, id: :desc) }
  scope :not_cancelled, -> { where.not(status: "cancelled") }

  def editable?
    status == "in_progress"
  end
end
