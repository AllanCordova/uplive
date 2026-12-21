# frozen_string_literal: true

module Performance
  class NutritionWindow
    def self.measure(days:, calorie_target:, protein_target:)
      hits = days.count do |day|
        ::Performance::AttributeMath.vitality_hit?(
          calories: day[:calories], protein: day[:protein], calorie_target:, protein_target:
        )
      end
      { percent: ::Performance::AttributeMath.percent(hits, days.size), last_on: days.map { |day| day[:occurred_on] }.max }
    end
  end
end
