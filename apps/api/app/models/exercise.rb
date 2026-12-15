class Exercise < ApplicationRecord
  MEASURE_KINDS = %w[weight_reps reps_only duration intensity_duration].freeze
  ACTIVITY_KINDS = %w[strength cardio sport].freeze
  MUSCLE_GROUPS = %w[chest back shoulders arms legs core other].freeze

  belongs_to :user
  has_many :routine_exercises, dependent: :restrict_with_exception

  validates :name, presence: true
  validates :measure_kind, inclusion: { in: MEASURE_KINDS }
  validates :activity_kind, inclusion: { in: ACTIVITY_KINDS }
  validates :muscle_group, inclusion: { in: MUSCLE_GROUPS }

  scope :active, -> { where(archived: false) }
  scope :ordered, -> { order(:name, :id) }
end
