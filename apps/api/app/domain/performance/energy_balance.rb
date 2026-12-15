# frozen_string_literal: true

module Performance
  DayBalance = Data.define(
    :date, :eaten_kcal, :basal_kcal, :workout_kcal, :spent_kcal, :balance_kcal,
    :workout_note, :calories_target, :displayed_calories_target
  ) do
    def as_json(*)
      {
        date: date.iso8601,
        eaten_kcal:,
        basal_kcal:,
        workout_kcal:,
        spent_kcal:,
        balance_kcal:,
        workout_note:,
        calories_target:,
        displayed_calories_target:
      }
    end
  end

  EnergyBalanceResult = Data.define(:from, :to, :days, :settings, :notes) do
    def as_json(*)
      eaten = days.sum(&:eaten_kcal)
      spent = days.sum(&:spent_kcal)
      {
        from: from.iso8601,
        to: to.iso8601,
        include_workout_calories_in_target: settings.include_workout_calories_in_target,
        profile_complete: settings.profile_complete?,
        notes:,
        days: days.map(&:as_json),
        eaten_kcal: eaten,
        spent_kcal: spent,
        balance_kcal: eaten - spent
      }
    end
  end

  class EnergyBalance
    def self.build(from:, to:, facts:, through: to)
      days = (from..to).map { |date| date > through ? empty_day(date, facts) : day_for(date, facts) }
      notes = facts.settings.profile_complete? ? [] : [ "missing_body_profile" ]
      EnergyBalanceResult.new(from:, to:, days:, settings: facts.settings, notes:)
    end

    def self.day_for(date, facts)
      weight = weight_on(facts.weights, date)
      sessions = facts.sessions.select { |session| session.occurred_on == date }
      workout_kcal, note = workout_for(sessions, weight)
      basal = BasalMetabolicRate.kcal(
        sex: facts.settings.sex, age_years: facts.settings.age_years,
        height_cm: facts.settings.height_cm, weight_kg: weight
      )
      eaten = facts.eaten_by_date[date].to_i
      spent = basal.to_i + workout_kcal.to_i
      target = facts.calories_target
      bonus = facts.settings.include_workout_calories_in_target ? workout_kcal.to_i : 0
      DayBalance.new(
        date:, eaten_kcal: eaten, basal_kcal: basal, workout_kcal:, spent_kcal: spent,
        balance_kcal: eaten - spent, workout_note: note, calories_target: target,
        displayed_calories_target: target + bonus
      )
    end

    def self.workout_for(sessions, weight)
      return [ 0, nil ] if sessions.empty?
      return [ nil, "missing_weight" ] if weight.nil?

      kcal = sessions.sum { |session| SessionCalorieEstimate.kcal(session:, weight_kg: weight).to_i }
      [ kcal, nil ]
    end

    def self.empty_day(date, facts)
      target = facts.calories_target
      DayBalance.new(
        date:, eaten_kcal: 0, basal_kcal: nil, workout_kcal: 0, spent_kcal: 0,
        balance_kcal: 0, workout_note: nil, calories_target: target, displayed_calories_target: target
      )
    end

    def self.weight_on(weights, date)
      weights.select { |point| point.occurred_on <= date }.max_by(&:occurred_on)&.weight_kg
    end
    private_class_method :day_for, :empty_day, :workout_for, :weight_on
  end
end
