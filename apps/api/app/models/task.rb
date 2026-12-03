class Task < ApplicationRecord
  validates :title, presence: true

  before_create :assign_next_position

  scope :ordered, -> { order(:position, :id) }

  def self.reorder!(ids)
    transaction do
      ids.each_with_index do |id, index|
        where(id: id).update_all(position: index)
      end
    end
  end

  def as_json(options = {})
    super(options.merge(only: %i[id title description position created_at updated_at]))
  end

  private

  def assign_next_position
    self.position = (Task.maximum(:position) || -1) + 1
  end
end
