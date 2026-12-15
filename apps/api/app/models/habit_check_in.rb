class HabitCheckIn < ApplicationRecord
  belongs_to :habit

  validates :occurred_on, presence: true
  validates :count, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
  validates :occurred_on, uniqueness: { scope: :habit_id }
end
