class SavedMealsController < ApplicationController
  before_action :require_verified_email!

  rescue_from ::Nutrition::ValidationError do |error|
    render json: { errors: error.messages }, status: :unprocessable_content
  end

  rescue_from ::Nutrition::NotFoundError do |error|
    render json: { error: error.message }, status: :not_found
  end

  def initialize(
    list_saved_meals: ::NutritionComposition.list_saved_meals,
    create_saved_meal: ::NutritionComposition.create_saved_meal,
    update_saved_meal: ::NutritionComposition.update_saved_meal,
    destroy_saved_meal: ::NutritionComposition.destroy_saved_meal,
    log_saved_meal: ::NutritionComposition.log_saved_meal
  )
    @list_saved_meals = list_saved_meals
    @create_saved_meal = create_saved_meal
    @update_saved_meal = update_saved_meal
    @destroy_saved_meal = destroy_saved_meal
    @log_saved_meal = log_saved_meal
    super()
  end

  def index
    render json: @list_saved_meals.call(user_id: current_user.id)
  end

  def create
    meal = @create_saved_meal.call(user_id: current_user.id, **saved_meal_attributes)
    render json: meal, status: :created
  end

  def update
    render json: @update_saved_meal.call(params[:id], user_id: current_user.id, **saved_meal_attributes)
  end

  def destroy
    @destroy_saved_meal.call(params[:id], user_id: current_user.id)
    head :no_content
  end

  def log
    entries = @log_saved_meal.call(
      params[:id],
      user_id: current_user.id,
      occurred_on: params.require(:occurred_on),
      meal_slot: params.require(:meal_slot),
      servings: params[:servings]
    )
    render json: entries, status: :created
  end

  private

  def saved_meal_attributes
    raw = params.require(:saved_meal).permit(
      :name, :notes, :default_servings,
      items: %i[food_id name quantity unit calories protein_g carbs_g fat_g]
    ).to_h.symbolize_keys
    raw[:items] = Array(raw[:items]).map { |item| item.to_h.symbolize_keys }
    raw
  end
end
