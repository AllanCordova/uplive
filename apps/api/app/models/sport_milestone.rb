class SportMilestone < ApplicationRecord
  STATUSES = %w[open completed].freeze

  belongs_to :user

  validates :activity_name, :title, presence: true
  validates :status, inclusion: { in: STATUSES }
  validates :distance_km, numericality: { greater_than: 0 }, allow_nil: true
  validates :duration_seconds, numericality: { only_integer: true, greater_than: 0 }, allow_nil: true

  def completed?
    status == "completed"
  end
end
