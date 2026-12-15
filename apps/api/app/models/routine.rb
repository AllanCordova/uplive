class Routine < ApplicationRecord
  WEEKDAYS = (0..6).to_a.freeze

  belongs_to :user
  belongs_to :habit, optional: true
  has_many :routine_exercises, -> { order(:position, :id) }, dependent: :destroy, inverse_of: :routine
  has_many :workout_sessions, dependent: :nullify

  validates :name, presence: true
  validate :schedule_days_must_be_weekdays

  before_create :assign_next_position

  scope :active, -> { where(archived: false) }
  scope :ordered, -> { order(:position, :id) }

  def scheduled_on?(date)
    return true unless repeats
    return true if schedule_days.empty?

    schedule_days.include?(date.wday)
  end

  private

  def schedule_days_must_be_weekdays
    days = Array(schedule_days).map(&:to_i)
    return if days.empty?
    return if days.uniq.sort == days.sort && days.all? { |day| WEEKDAYS.include?(day) }

    errors.add(:schedule_days, "must be unique weekdays from 0 (Sun) to 6 (Sat)")
  end

  def assign_next_position
    self.position = (Routine.where(user_id:).maximum(:position) || -1) + 1
  end
end
