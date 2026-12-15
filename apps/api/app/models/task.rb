class Task < ApplicationRecord
  STATUSES = %w[pending completed].freeze
  PRIORITIES = %w[none low medium high].freeze
  COLORS = %w[none red orange yellow green blue purple gray].freeze
  SORTS = %w[position due_at priority created_at].freeze
  DUE_PRESETS = %w[today overdue].freeze
  PRIORITY_ORDER = Arel.sql(
    "CASE priority WHEN 'high' THEN 0 WHEN 'medium' THEN 1 WHEN 'low' THEN 2 ELSE 3 END"
  ).freeze

  belongs_to :user

  validates :title, presence: true
  validates :status, inclusion: { in: STATUSES }
  validates :priority, inclusion: { in: PRIORITIES }
  validates :color, inclusion: { in: COLORS }

  before_validation :sync_completed_at
  before_create :assign_next_position

  scope :ordered, -> { order(:position, :id) }

  private

  def sync_completed_at
    if status == "completed"
      self.completed_at ||= Time.current
    else
      self.completed_at = nil
    end
  end

  def assign_next_position
    self.position = (Task.where(user_id: user_id).maximum(:position) || -1) + 1
  end
end
