# frozen_string_literal: true

module ObjectiveComposition
  module_function

  def repository
    Objectives::ActiveRecordObjectiveRepository.new
  end

  def unit
    Objectives::ActiveRecordUnitOfWork.new
  end

  def show_objectives
    Objectives::ShowObjectives.new(repository:)
  end

  def save_draft
    Objectives::SaveObjectiveDraft.new(repository:)
  end

  def apply_objectives
    Objectives::ApplyObjectives.new(repository:, unit:, habits: apply_habits, routines: apply_routines, nutrition: apply_nutrition)
  end

  def apply_habits
    Objectives::ApplyHabitPlan.new(
      list_habits: HabitComposition.list_habits,
      create_habit: HabitComposition.create_habit
    )
  end

  def apply_routines
    Objectives::ApplyRoutinePlan.new(
      list_exercises: WorkoutComposition.list_exercises,
      list_routines: WorkoutComposition.list_routines,
      list_habits: HabitComposition.list_habits,
      create_routine: WorkoutComposition.create_routine
    )
  end

  def apply_nutrition
    Objectives::ApplyNutritionPlan.new(
      update_settings: PerformanceComposition.update_settings,
      upsert_weight: NutritionComposition.upsert_body_weight,
      update_goal: NutritionComposition.update_goal,
      list_foods: NutritionComposition.list_foods,
      create_food: NutritionComposition.create_food,
      list_saved_meals: NutritionComposition.list_saved_meals,
      create_saved_meal: NutritionComposition.create_saved_meal
    )
  end
end
