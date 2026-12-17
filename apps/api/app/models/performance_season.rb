class PerformanceSeason < ApplicationRecord
  STATUSES = %w[active closed].freeze
  LENGTH_DAYS = 90

  belongs_to :user
  has_one :season_report, dependent: :destroy

  validates :name, presence: true, length: { maximum: 40 }
  validates :status, inclusion: { in: STATUSES }
  validates :length_days, numericality: { only_integer: true, greater_than: 0 }

  def ends_on
    started_on + length_days - 1
  end
end
