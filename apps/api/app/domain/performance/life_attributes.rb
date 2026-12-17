# frozen_string_literal: true

module Performance
  class LifeAttributes
    AXES = [
      [ "strength", "Strength", "Season strength index, scaled with a square root. A planned rest day counts as showing up." ],
      [ "agility", "Agility", "Sport and cardio hours this season, plus 5 points for each completed milestone." ],
      [ "vitality", "Vitality", "Logged days that hit protein and stayed within 10% of the calorie target. Linked habits average in." ],
      [ "discipline", "Discipline", "Habit check-ins on scheduled days, and tasks finished among those due this season." ]
    ].freeze

    def self.build(facts)
      new(facts).as_json
    end

    def self.report(attributes)
      %w[strength agility vitality discipline].each_with_object({}) do |key, report|
        score = attributes.find { |row| row[:key] == key }[:score]
        report[key.to_sym] = score
        report[:"#{key}_rise"] = score
      end
    end

    def initialize(facts)
      @facts = facts
    end

    def as_json
      AXES.map { |key, label, source| axis(key, label, raw_for(key), last_on_for(key), source) } + [ intellect ]
    end

    private

    def axis(key, label, raw, last_on, source)
      score = raw.nil? ? nil : ::Performance::AttributeMath.rust(raw:, days_quiet: ::Performance::AttributeMath.days_since(@facts.today, last_on))
      { key:, label:, score:, raw:, locked: false, rust: raw.nil? || score.nil? ? 0 : raw - score, source: }
    end

    def raw_for(key)
      case key
      when "strength" then ::Performance::AttributeMath.strength_score(@facts.strength_index)
      when "agility" then ::Performance::AttributeMath.agility_score(seconds: @facts.practice_seconds, milestones: @facts.milestones)
      when "vitality" then ::Performance::AttributeMath.blend(@facts.nutrition_percent, @facts.linked_habit_percent)
      else ::Performance::AttributeMath.blend(@facts.habit_percent, @facts.task_percent)
      end
    end

    def last_on_for(key)
      {
        "strength" => @facts.strength_last_on,
        "agility" => @facts.agility_last_on,
        "vitality" => @facts.vitality_last_on
      }.fetch(key, @facts.discipline_last_on)
    end

    def intellect
      {
        key: "intellect", label: "Intellect", score: nil, raw: nil, locked: true, rust: 0,
        source: "Reserved for Studies. This axis stays locked."
      }
    end
  end
end
