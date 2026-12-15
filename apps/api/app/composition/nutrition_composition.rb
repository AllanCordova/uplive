# frozen_string_literal: true

module NutritionComposition
  module_function

  def repository
    Nutrition::ActiveRecordNutritionRepository.new
  end

  def saved_meal_repository
    Nutrition::ActiveRecordSavedMealRepository.new
  end

  def catalog_repository
    Nutrition::ActiveRecordCatalogFoodRepository.new
  end

  def body_weight_repository
    Nutrition::ActiveRecordBodyWeightRepository.new
  end

  def search_port
    Nutrition::OpenFoodFactsClient.new
  end

  def get_goal = Nutrition::GetGoal.new(repository:)
  def update_goal = Nutrition::UpdateGoal.new(repository:)

  def list_foods = Nutrition::ListFoods.new(repository:)
  def create_food = Nutrition::CreateFood.new(repository:)
  def update_food = Nutrition::UpdateFood.new(repository:)
  def destroy_food = Nutrition::DestroyFood.new(repository:)
  def search_external_foods = Nutrition::SearchExternalFoods.new(catalog_repository:)
  def sync_catalog_foods = Nutrition::SyncCatalogFoods.new(search_port:, catalog_repository:)

  def get_diary = Nutrition::GetDiary.new(repository:, energy_bonus: PerformanceComposition.energy_bonus)
  def get_meal_entry = Nutrition::GetMealEntry.new(repository:)
  def create_meal_entry = Nutrition::CreateMealEntry.new(repository:)
  def update_meal_entry = Nutrition::UpdateMealEntry.new(repository:)
  def destroy_meal_entry = Nutrition::DestroyMealEntry.new(repository:)
  def copy_meals = Nutrition::CopyMeals.new(repository:)

  def list_saved_meals = Nutrition::ListSavedMeals.new(repository: saved_meal_repository)
  def create_saved_meal = Nutrition::CreateSavedMeal.new(repository: saved_meal_repository, nutrition_repository: repository)
  def update_saved_meal = Nutrition::UpdateSavedMeal.new(repository: saved_meal_repository, nutrition_repository: repository)
  def destroy_saved_meal = Nutrition::DestroySavedMeal.new(repository: saved_meal_repository)
  def log_saved_meal = Nutrition::LogSavedMeal.new(repository: saved_meal_repository)

  def list_body_weights = Nutrition::ListBodyWeights.new(repository: body_weight_repository)
  def upsert_body_weight = Nutrition::UpsertBodyWeight.new(repository: body_weight_repository)
  def destroy_body_weight = Nutrition::DestroyBodyWeight.new(repository: body_weight_repository)

  def get_adaptive_suggestion
    Nutrition::GetAdaptiveSuggestion.new(
      nutrition_repository: repository,
      body_weight_repository:
    )
  end
end
