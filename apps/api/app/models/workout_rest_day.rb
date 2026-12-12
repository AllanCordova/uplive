class WorkoutRestDay < ApplicationRecord
  belongs_to :user

  validates :occurred_on, presence: true, uniqueness: { scope: :user_id }
  validate :occurred_on_cannot_be_future

  private

  def occurred_on_cannot_be_future
    return if occurred_on.blank? || occurred_on <= Date.current

    errors.add(:occurred_on, "cannot be in the future")
  end
end
