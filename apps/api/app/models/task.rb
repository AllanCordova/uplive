class Task < ApplicationRecord
  validates :title, presence: true

  before_create :assign_next_position

  scope :ordered, -> { order(:position, :id) }

  private

  def assign_next_position
    self.position = (Task.maximum(:position) || -1) + 1
  end
end
