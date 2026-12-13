# frozen_string_literal: true

module Workouts
  class ActiveRecordWorkoutRepository
    include WorkoutRepository
    include WorkoutMappers
    include ExerciseOps
    include SessionOps
    include SessionHistory
    include RoutineCoverOps
    include RestDayOps
    include NextLoadOps

    def list_exercises(user_id:, archived: false)
      StarterExercises.ensure_for!(user_id:) unless archived
      scope = Exercise.where(user_id:).ordered
      scope = archived ? scope.where(archived: true) : scope.active
      scope.map { |row| to_exercise(row) }
    end

    def find_exercise(id, user_id:)
      StarterExercises.ensure_for!(user_id:)
      to_exercise(exercise_scope(user_id).find(id))
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Exercise with 'id'=#{id}"
    end

    def create_exercise(user_id:, **attributes)
      save_exercise!(Exercise.new(exercise_create_attrs(user_id, attributes)))
    end

    def update_exercise(id, user_id:, **attributes)
      record = exercise_scope(user_id).find(id)
      record.assign_attributes(attributes.slice(
        :name, :measure_kind, :activity_kind, :archived, :muscle_group, :description, :gif_url
      ))
      record.name = record.name.to_s.strip if attributes.key?(:name)
      save_exercise!(record)
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Exercise with 'id'=#{id}"
    end

    def list_routines(user_id:, archived: false)
      scope = Routine.where(user_id:).ordered.includes(routine_exercises: :exercise)
      scope = archived ? scope.where(archived: true) : scope.active
      scope.map { |row| to_routine(row) }
    end

    def find_routine(id, user_id:)
      to_routine(routine_scope(user_id).includes(routine_exercises: :exercise).find(id))
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Routine with 'id'=#{id}"
    end

    def create_routine(user_id:, name:, notes: nil, exercises: [], schedule_days: [], repeats: true, habit_id: nil)
      Routine.transaction do
        routine = Routine.new(user_id:, name: name.to_s.strip, notes:,
                              habit_id: resolve_habit_id(user_id, habit_id),
                              schedule_days: normalize_days(schedule_days),
                              repeats: ActiveModel::Type::Boolean.new.cast(repeats))
        raise ValidationError, routine.errors.full_messages unless routine.save
        replace_routine_exercises!(routine, user_id, exercises)
        to_routine(routine.reload)
      end
    end

    def update_routine(id, user_id:, **attributes)
      Routine.transaction do
        routine = routine_scope(user_id).find(id)
        attrs = attributes.slice(:name, :notes, :archived, :repeats)
        attrs[:name] = attrs[:name].to_s.strip if attrs.key?(:name)
        attrs[:habit_id] = resolve_habit_id(user_id, attributes[:habit_id]) if attributes.key?(:habit_id)
        if attributes.key?(:schedule_days)
          attrs[:schedule_days] = normalize_days(attributes[:schedule_days])
        end
        routine.assign_attributes(attrs)
        raise ValidationError, routine.errors.full_messages unless routine.save
        replace_routine_exercises!(routine, user_id, attributes[:exercises]) if attributes.key?(:exercises)
        to_routine(routine.reload)
      end
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Routine with 'id'=#{id}"
    end

    def delete_routine(id, user_id:)
      routine_scope(user_id).find(id).destroy!
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Routine with 'id'=#{id}"
    end

    def list_sessions(user_id:, status: nil)
      scope = WorkoutSession.where(user_id:).not_cancelled.ordered
      scope = scope.where(status:) if status.present?
      scope.includes(session_exercises: :session_sets).map { |row| to_session(row) }
    end

    def find_session(id, user_id:)
      record = session_scope(user_id).includes(session_exercises: :session_sets).find(id)
      with_previous(to_session(record), record)
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find WorkoutSession with 'id'=#{id}"
    end

    def start_session(user_id:, routine_id: nil, name: nil, occurred_on: nil)
      day = occurred_on || Date.current
      raise ValidationError, [ "Cannot start a session on a future date" ] if day > Date.current
      WorkoutSession.transaction do
        clear_rest_day!(user_id:, occurred_on: day)
        session = routine_id ? start_from_routine!(user_id:, routine_id:, day:) : start_blank!(user_id:, name:, day:)
        find_session(session.id, user_id:)
      end
    end

    def complete_session(id, user_id:, update_routine: false)
      WorkoutSession.transaction do
        session = session_scope(user_id).includes(:routine, session_exercises: :session_sets).find(id)
        raise ValidationError, [ "Session is not in progress" ] unless session.editable?
        linked_habit_id = session.linked_habit_id || session.routine&.habit_id
        session.update!(status: "completed", completed_at: Time.current, linked_habit_id:)
        sync_routine_targets!(session) if update_routine && session.routine_id
        to_session(session.reload)
      end
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find WorkoutSession with 'id'=#{id}"
    rescue ActiveRecord::RecordInvalid => error
      raise ValidationError, error.record.errors.full_messages
    end

    def cancel_session(id, user_id:)
      session = session_scope(user_id).find(id)
      raise ValidationError, [ "Session is already cancelled" ] if session.status == "cancelled"
      session.update!(status: "cancelled", completed_at: Time.current)
      to_session(session)
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find WorkoutSession with 'id'=#{id}"
    end

    def update_set(session_id:, set_id:, user_id:, **attributes)
      session = session_scope(user_id).find(session_id)
      raise ValidationError, [ "Completed sessions are immutable" ] unless session.editable?
      set = SessionSet.joins(session_exercise: :workout_session)
        .where(workout_sessions: { id: session.id, user_id: }).find(set_id)
      set.assign_attributes(attributes.slice(:weight, :reps, :duration_seconds, :intensity))
      set.completed = set_complete?(set)
      raise ValidationError, set.errors.full_messages unless set.save
      find_session(session.id, user_id:)
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find set"
    end

    private

    def exercise_scope(user_id) = Exercise.where(user_id:)
    def routine_scope(user_id) = Routine.where(user_id:)
    def session_scope(user_id) = WorkoutSession.where(user_id:)
    def normalize_days(days) = Array(days).map(&:to_i).uniq.sort
    def save_exercise!(record)
      raise ValidationError, record.errors.full_messages unless record.save
      to_exercise(record)
    end

    def measure_kind_for(attributes)
      return attributes[:measure_kind] if attributes[:measure_kind].present?
      %w[cardio sport].include?(attributes[:activity_kind]) ? "intensity_duration" : "weight_reps"
    end

    def exercise_create_attrs(user_id, attributes)
      {
        user_id:,
        name: attributes[:name].to_s.strip,
        activity_kind: attributes[:activity_kind] || "strength",
        measure_kind: measure_kind_for(attributes),
        muscle_group: attributes[:muscle_group] || "other",
        description: attributes[:description],
        gif_url: attributes[:gif_url].presence || StarterCatalog.gif_for(attributes[:name])
      }
    end

    def replace_routine_exercises!(routine, user_id, exercises)
      routine.routine_exercises.destroy_all
      Array(exercises).each_with_index do |item, index|
        attrs = item.to_h.symbolize_keys
        exercise = exercise_scope(user_id).active.find(attrs.fetch(:exercise_id))
        row = routine.routine_exercises.build(
          exercise:, position: index,
          target_sets: attrs.fetch(:target_sets, 3),
          target_reps: attrs[:target_reps],
          target_weight: attrs[:target_weight],
          target_duration_seconds: attrs[:target_duration_seconds],
          target_intensity: attrs[:target_intensity]
        )
        raise ValidationError, row.errors.full_messages unless row.save
      end
    rescue ActiveRecord::RecordNotFound
      raise ValidationError, [ "Exercise not found" ]
    rescue KeyError => error
      raise ValidationError, [ error.message ]
    end
  end
end
