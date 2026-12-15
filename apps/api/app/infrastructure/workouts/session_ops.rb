# frozen_string_literal: true

module Workouts
  module SessionOps
    def start_from_routine!(user_id:, routine_id:, day:)
      routine = routine_scope(user_id).includes(routine_exercises: :exercise).find(routine_id)
      raise ValidationError, [ "Routine has no exercises" ] if routine.routine_exercises.empty?
      session = WorkoutSession.create!(
        user_id:, routine:, linked_habit_id: routine.habit_id, name: routine.name,
        status: "in_progress", occurred_on: day, started_at: Time.current
      )
      routine.routine_exercises.each_with_index do |item, index|
        se = session.session_exercises.create!(
          exercise: item.exercise, exercise_name: item.exercise.name,
          measure_kind: item.exercise.measure_kind,
          supports_distance: item.exercise.supports_distance, position: index
        )
        item.target_sets.times { |i| se.session_sets.create!(position: i, completed: false) }
      end
      to_session(session.reload)
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Routine with 'id'=#{routine_id}"
    end

    def start_blank!(user_id:, name:, day:)
      title = name.to_s.strip
      raise ValidationError, [ "Name is required" ] if title.empty?
      to_session(WorkoutSession.create!(
        user_id:, name: title, status: "in_progress", occurred_on: day, started_at: Time.current
      ))
    end

    def set_complete?(set)
      case set.session_exercise.measure_kind
      when "duration" then set.duration_seconds.to_i.positive?
      when "reps_only" then set.reps.to_i.positive?
      when "intensity_duration"
        set.intensity.present? && (set.duration_seconds.to_i.positive? || set.distance_km.to_f.positive?)
      else set.weight.present? && set.reps.to_i.positive?
      end
    end

    def sync_routine_targets!(session)
      routine = routine_scope(session.user_id).includes(:routine_exercises).find(session.routine_id)
      session.session_exercises.each do |se|
        next unless se.exercise_id
        item = routine.routine_exercises.find { |row| row.exercise_id == se.exercise_id }
        next unless item
        last = se.session_sets.select(&:completed).last
        next unless last
        target_duration_seconds, target_distance_km = synced_cardio_targets(last, item)
        item.update!(
          target_reps: last.reps.to_i.positive? ? last.reps : item.target_reps,
          target_weight: last.weight.present? && last.weight >= 0 ? last.weight : item.target_weight,
          target_duration_seconds:,
          target_distance_km:,
          target_intensity: last.intensity || item.target_intensity
        )
      end
    end

    def synced_cardio_targets(last, item)
      if last.distance_km.present? && last.distance_km.positive?
        [ nil, last.distance_km ]
      elsif last.duration_seconds.to_i.positive?
        [ last.duration_seconds, nil ]
      else
        [ item.target_duration_seconds, item.target_distance_km ]
      end
    end

    def resolve_habit_id(user_id, habit_id)
      return nil if habit_id.blank?

      Habit.where(user_id:).find(habit_id).id
    rescue ActiveRecord::RecordNotFound
      raise ValidationError, [ "Habit not found" ]
    end

    def mark_habit_incremented(id, user_id:, incremented:)
      session = session_scope(user_id).includes(session_exercises: :session_sets).find(id)
      session.update!(habit_incremented: incremented)
      to_session(session.reload)
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find WorkoutSession with 'id'=#{id}"
    end
  end
end
