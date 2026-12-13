# frozen_string_literal: true

module NutritionComposition
  module_function

  def repository
    Nutrition::ActiveRecordNutritionRepository.new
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
  def search_external_foods = Nutrition::SearchExternalFoods.new(search_port:)

  def get_diary = Nutrition::GetDiary.new(repository:)
  def create_meal_entry = Nutrition::CreateMealEntry.new(repository:)
  def update_meal_entry = Nutrition::UpdateMealEntry.new(repository:)
  def destroy_meal_entry = Nutrition::DestroyMealEntry.new(repository:)
  def copy_meals = Nutrition::CopyMeals.new(repository:)
end
