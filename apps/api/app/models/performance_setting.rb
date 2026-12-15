class PerformanceSetting < ApplicationRecord
  SEXES = %w[male female].freeze

  belongs_to :user

  validates :sex, inclusion: { in: SEXES }, allow_nil: true
  validates :age_years, numericality: { only_integer: true, in: 13..100 }, allow_nil: true
  validates :height_cm, numericality: { greater_than_or_equal_to: 120, less_than_or_equal_to: 230 }, allow_nil: true
end
