class ObjectiveProfile < ApplicationRecord
  STATUSES = %w[pending dismissed completed].freeze

  belongs_to :user

  validates :status, inclusion: { in: STATUSES }
end
