# frozen_string_literal: true

module Performance
  class BasalMetabolicRate
    def self.kcal(sex:, age_years:, height_cm:, weight_kg:)
      return nil if sex.nil? || age_years.nil? || height_cm.nil? || !weight_kg&.positive?

      base = (10 * weight_kg) + (6.25 * height_cm) - (5 * age_years)
      (sex == "male" ? base + 5 : base - 161).round
    end
  end
end
