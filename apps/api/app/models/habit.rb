class Habit < ApplicationRecord
  COLORS = Task::COLORS
  CATEGORIES = %w[general health fitness mind learning home productivity].freeze
  WEEKDAYS = (0..6).to_a.freeze

  belongs_to :user
  has_many :habit_check_ins, dependent: :destroy
  has_many :routines, dependent: :nullify
  has_many :linked_workout_sessions, class_name: "WorkoutSession", foreign_key: :linked_habit_id,
    dependent: :nullify, inverse_of: :linked_habit
  has_many :vitality_habit_links, dependent: :destroy

  validates :title, presence: true
  validates :color, inclusion: { in: COLORS }
  validates :category, inclusion: { in: CATEGORIES }
  validates :target_per_day, numericality: { only_integer: true, greater_than: 0 }
  validate :schedule_days_must_be_weekdays

  before_create :assign_next_position

  scope :ordered, -> { order(:position, :id) }
  scope :active, -> { where(archived: false) }
  scope :archived, -> { where(archived: true) }

  def scheduled_on?(date)
    schedule_days.include?(date.wday)
  end

  private

  def schedule_days_must_be_weekdays
    days = Array(schedule_days).map(&:to_i)
    if days.empty?
      errors.add(:schedule_days, "must include at least one weekday")
      return
    end
    return if days.uniq.sort == days.sort && days.all? { |day| WEEKDAYS.include?(day) }

    errors.add(:schedule_days, "must be unique weekdays from 0 (Sun) to 6 (Sat)")
  end

  def assign_next_position
    self.position = (Habit.where(user_id:).maximum(:position) || -1) + 1
  end
end
