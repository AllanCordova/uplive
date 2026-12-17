# frozen_string_literal: true

module Objectives
  class Answers
    GOALS = %w[muscle strength fitness fat_loss].freeze
    EXPERIENCES = %w[beginner intermediate advanced].freeze
    PLACES = %w[gym home].freeze
    MIN_SESSION = 15
    MAX_SESSION = 180
    FOCUSES = %w[chest back shoulders arms legs core].freeze
    AREAS = %w[knees lower_back shoulders wrists].freeze
    DIRECTIONS = %w[lose maintain gain].freeze
    PATTERNS = %w[omnivore vegetarian vegan].freeze
    DIET_AVOIDS = %w[lactose gluten red_meat].freeze
    ACTIVITIES = %w[sedentary light moderate active very_active].freeze
    SEXES = %w[male female].freeze

    def initialize(raw)
      @raw = raw.to_h.deep_symbolize_keys
    end

    def to_h = @raw
    def habits_skipped = truthy(@raw[:habits_skipped])
    def workouts_skipped = truthy(@raw[:workouts_skipped])
    def nutrition_skipped = truthy(@raw[:nutrition_skipped])
    def habits = Array(@raw[:habits]).map { |row| row.to_h.symbolize_keys }
    def workouts = hash_at(:workouts)
    def body = hash_at(:body)
    def nutrition = hash_at(:nutrition)

    def validate_for_apply!
      errors = []
      errors.concat(habit_errors) unless habits_skipped
      errors.concat(workout_errors) unless workouts_skipped
      errors.concat(nutrition_errors) unless nutrition_skipped
      raise ValidationError, errors if errors.any?
    end

    private

    def habit_errors
      habits.filter_map do |row|
        "Unknown habit offer" unless row[:offer_id].blank? || HabitCatalog.find(row[:offer_id].to_s)
      end.uniq
    end

    def workout_errors
      plan = workouts
      return [ "Training answers are missing" ] if plan.nil?

      errors = []
      errors << "Choose a training goal" if training_goals(plan).empty?
      errors << "Unknown training goal" if Array(plan[:goals]).map(&:to_s).any? { |goal| GOALS.exclude?(goal) }
      errors << "Choose your experience" unless EXPERIENCES.include?(plan[:experience].to_s)
      errors << "Choose gym or home" unless PLACES.include?(plan[:place].to_s)
      errors << "Choose a session length" unless plan[:session_minutes].to_i.between?(MIN_SESSION, MAX_SESSION)
      errors.concat(day_errors(plan[:schedule_days]))
      errors.concat(list_errors(plan[:focus], FOCUSES, "muscle focus"))
      errors.concat(list_errors(plan[:avoid], AREAS, "area to avoid"))
      errors.concat(body_errors)
      errors
    end

    def nutrition_errors
      diet = nutrition
      return [ "Nutrition answers are missing" ] if diet.nil?

      errors = []
      errors << "Choose a food goal" unless DIRECTIONS.include?(diet[:direction].to_s)
      errors << "Choose an eating pattern" unless PATTERNS.include?(diet[:pattern].to_s)
      errors << "Choose an activity level" unless ACTIVITIES.include?(diet[:activity].to_s)
      errors << "Choose 3 or 4 meals" unless [ 3, 4 ].include?(diet[:meals].to_i)
      errors.concat(list_errors(diet[:avoid], DIET_AVOIDS, "food restriction"))
      errors.concat(body_errors)
      errors
    end

    def body_errors
      profile = body
      return [ "Add sex, age, height, and weight" ] if profile.nil?

      errors = []
      errors << "Choose sex" unless SEXES.include?(profile[:sex].to_s)
      errors << "Age must be between 13 and 100" unless (13..100).cover?(profile[:age_years].to_i)
      height = profile[:height_cm].to_f
      errors << "Height must be between 120 and 230 cm" unless height >= 120 && height <= 230
      weight = profile[:weight_kg].to_f
      errors << "Weight must be between 20 and 400 kg" unless weight > 20 && weight <= 400
      errors
    end

    def day_errors(days)
      parsed = Array(days).map(&:to_i).uniq
      return [] if parsed.size.between?(1, 6) && parsed.all? { |day| (0..6).cover?(day) }

      [ "Pick 1 to 6 training days" ]
    end

    def training_goals(plan)
      listed = Array(plan[:goals]).map(&:to_s).select { |goal| GOALS.include?(goal) }
      return listed if listed.any?

      goal = plan[:goal].to_s
      GOALS.include?(goal) ? [ goal ] : []
    end

    def list_errors(values, allowed, label)
      unknown = Array(values).map(&:to_s) - allowed
      return [] if unknown.empty?

      [ "Unknown #{label}" ]
    end

    def hash_at(key)
      value = @raw[key]
      return nil unless value.is_a?(Hash)

      value.symbolize_keys
    end

    def truthy(value)
      [ true, "true", 1, "1" ].include?(value)
    end
  end
end
