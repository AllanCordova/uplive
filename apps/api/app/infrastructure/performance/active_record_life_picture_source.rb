# frozen_string_literal: true

module Performance
  class ActiveRecordLifePictureSource
    include LifePictureSource

    def initialize(strength:)
      @strength = strength
    end

    def load(user_id:, from:, through:)
      practice_seconds, practice_on = practice(user_id, from, through)
      milestone_on = SportMilestone.where(user_id:, status: "completed", completed_on: from..through).maximum(:completed_on)
      nutrition = nutrition_window(user_id, from, through)
      linked = habit_window(user_id, from, through, linked: true)
      habits = habit_window(user_id, from, through, linked: false)
      tasks = task_window(user_id, from, through)
      ::Performance::LifeFacts.new(
        today: through,
        strength_index: strength_index(user_id, from, through),
        strength_last_on: strength_last_on(user_id, from, through),
        practice_seconds:, milestones: milestone_count(user_id, from, through),
        agility_last_on: [ practice_on, milestone_on ].compact.max,
        nutrition_percent: nutrition[:percent], linked_habit_percent: linked[:percent],
        vitality_last_on: [ nutrition[:last_on], linked[:last_on] ].compact.max,
        habit_percent: habits[:percent], task_percent: tasks[:percent],
        discipline_last_on: [ habits[:last_on], tasks[:last_on] ].compact.max
      )
    end

    private

    def strength_index(user_id, from, through)
      facts = @strength.load(user_id:, through:, from:)
      ::Performance::StrengthProgress.build(facts:, through:, from:)[:score]
    end

    def strength_last_on(user_id, from, through)
      session_on = WorkoutSession.where(user_id:, status: "completed", occurred_on: from..through)
        .left_joins(session_exercises: :exercise)
        .where("exercises.activity_kind = 'strength' OR (exercises.id IS NULL AND session_exercises.measure_kind = 'weight_reps')")
        .maximum(:occurred_on)
      rest_on = WorkoutRestDay.where(user_id:, occurred_on: from..through).maximum(:occurred_on)
      [ session_on, rest_on ].compact.max
    end

    def practice(user_id, from, through)
      seconds = 0
      last = nil
      WorkoutSession.where(user_id:, status: "completed", occurred_on: from..through)
        .includes(session_exercises: %i[exercise session_sets]).each do |session|
          session.session_exercises.each do |exercise|
            next unless practice?(exercise)

            gained = exercise.session_sets.select(&:completed).sum { |set| set.duration_seconds.to_i }
            distance = exercise.session_sets.select(&:completed).sum { |set| set.distance_km.to_f }
            next if gained <= 0 && distance <= 0

            seconds += gained
            last = session.occurred_on if last.nil? || session.occurred_on > last
          end
        end
      [ seconds, last ]
    end

    def practice?(exercise)
      kind = exercise.exercise&.activity_kind
      return %w[cardio sport].include?(kind) if kind.present?

      %w[duration intensity_duration].include?(exercise.measure_kind)
    end

    def milestone_count(user_id, from, through)
      SportMilestone.where(user_id:, status: "completed", completed_on: from..through).count
    end

    def nutrition_window(user_id, from, through)
      goal = NutritionGoal.find_by(user_id:)
      days = MealEntry.where(user_id:, occurred_on: from..through).group(:occurred_on)
        .pluck(:occurred_on, Arel.sql("SUM(calories)"), Arel.sql("SUM(protein_g)"))
        .map { |occurred_on, calories, protein| { occurred_on:, calories: calories.to_f, protein: protein.to_f } }
      ::Performance::NutritionWindow.measure(
        days:, calorie_target: goal&.calories_target || 2000, protein_target: goal&.protein_target_g || 150
      )
    end

    def habit_window(user_id, from, through, linked:)
      scope = Habit.where(user_id:)
      scope = scope.where(id: VitalityHabitLink.where(user_id:).select(:habit_id)) if linked
      scope = scope.where(archived: false) unless linked
      habits = scope.map { |habit| { id: habit.id, schedule_days: habit.schedule_days, target: habit.target_per_day, created_on: habit.created_at.to_date } }
      check_ins = HabitCheckIn.where(habit_id: habits.map { |habit| habit[:id] }, occurred_on: from..through)
        .map { |row| { habit_id: row.habit_id, occurred_on: row.occurred_on, count: row.count } }
      ::Performance::HabitWindow.measure(habits:, check_ins:, from:, through:)
    end

    def task_window(user_id, from, through)
      tasks = Task.where(user_id:, due_at: from.in_time_zone.beginning_of_day..through.in_time_zone.end_of_day).map do |task|
        { completed: task.status == "completed", completed_on: task.status == "completed" ? task.completed_at&.to_date : nil }
      end
      ::Performance::TaskWindow.measure(tasks:)
    end
  end
end
