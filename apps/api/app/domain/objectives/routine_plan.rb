# frozen_string_literal: true

module Objectives
  module RoutinePlan
    NOTE = "Set up from your goals. Edit sets anytime."

    module_function

    def build(workout:, exercises:)
      plan = workout.to_h.symbolize_keys
      days = Array(plan[:schedule_days]).map(&:to_i).uniq.sort
      lookup = Array(exercises).index_by(&:name)
      names = RoutineTemplates.names_for(days.size, plan[:experience])
      blocked = RoutineTemplates.blocked_names(plan[:avoid])
      cap = RoutineTemplates.cap_for(plan[:session_minutes])

      names.each_with_index.filter_map do |name, index|
        assigned = days.each_with_index.filter_map { |day, day_index| day if day_index % names.size == index }
        next if assigned.empty?

        picked = pick_names(RoutineTemplates::LISTS[name], plan, blocked, lookup, cap)
        next if picked.empty?

        {
          name:,
          notes: NOTE,
          schedule_days: assigned,
          repeats: true,
          exercises: picked.map { |exercise_name| targets_for(lookup.fetch(exercise_name), plan) }
        }
      end
    end

    def pick_names(template_names, plan, blocked, lookup, cap)
      names = Array(template_names).reject { |name| blocked.include?(name) }
      names = names.select { |name| RoutineTemplates::HOME.include?(name) } if plan[:place].to_s == "home"
      names = names.select { |name| lookup.key?(name) }
      if names.empty? && plan[:place].to_s == "home"
        names = RoutineTemplates::HOME.reject { |name| blocked.include?(name) }.select { |name| lookup.key?(name) }
      end
      ordered = order_for_focus(names, plan[:focus], lookup)
      trimmed = ordered.first(cap)
      add_focus_extra(trimmed, plan, blocked, lookup, cap)
    end

    def order_for_focus(names, focus, lookup)
      groups = Array(focus).map(&:to_s)
      return names if groups.empty?

      preferred, rest = names.partition { |name| groups.include?(lookup[name].muscle_group) }
      preferred + rest
    end

    def add_focus_extra(names, plan, blocked, lookup, cap)
      return names if names.size >= cap

      groups = Array(plan[:focus]).map(&:to_s)
      extras = groups.flat_map { |group| RoutineTemplates::FOCUS_EXTRAS[group] || [] }
      extras = extras.select { |name| RoutineTemplates::HOME.include?(name) } if plan[:place].to_s == "home"
      extra = extras.find { |name| names.exclude?(name) && blocked.exclude?(name) && lookup.key?(name) }
      extra ? names + [ extra ] : names
    end

    def training_goals(plan)
      listed = Array(plan[:goals]).map(&:to_s)
      listed = [ plan[:goal].to_s ] if listed.empty?
      listed
    end

    def targets_for(exercise, plan)
      if exercise.measure_kind == "duration"
        return { exercise_id: exercise.id, target_sets: 3, target_duration_seconds: 30 }
      end

      goals = training_goals(plan)
      strength = goals.include?("strength") && plan[:experience].to_s != "beginner"
      hypertrophy = goals.intersect?(%w[muscle fat_loss])
      sets, reps = if strength && RoutineTemplates::COMPOUNDS.include?(exercise.name)
        [ 5, 5 ]
      elsif hypertrophy || plan[:experience].to_s == "beginner"
        [ 3, 10 ]
      elsif plan[:experience].to_s == "advanced"
        [ 4, 8 ]
      else
        [ 3, 8 ]
      end
      { exercise_id: exercise.id, target_sets: sets, target_reps: reps }
    end
  end
end
