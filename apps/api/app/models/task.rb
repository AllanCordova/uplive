class Task < ApplicationRecord
  belongs_to :user

  validates :title, presence: true

  before_create :assign_next_position

  scope :ordered, -> { order(:position, :id) }

  private

  def assign_next_position
    self.position = (Task.where(user_id: user_id).maximum(:position) || -1) + 1
  end
end
