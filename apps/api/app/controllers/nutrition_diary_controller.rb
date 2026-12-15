class NutritionDiaryController < ApplicationController
  before_action :require_verified_email!

  rescue_from ::Nutrition::ValidationError do |error|
    render json: { errors: error.messages }, status: :unprocessable_content
  end

  rescue_from ::Nutrition::NotFoundError do |error|
    render json: { error: error.message }, status: :not_found
  end

  def initialize(
    get_diary: ::NutritionComposition.get_diary,
    get_meal_entry: ::NutritionComposition.get_meal_entry,
    create_meal_entry: ::NutritionComposition.create_meal_entry,
    update_meal_entry: ::NutritionComposition.update_meal_entry,
    destroy_meal_entry: ::NutritionComposition.destroy_meal_entry,
    copy_meals: ::NutritionComposition.copy_meals
  )
    @get_diary = get_diary
    @get_meal_entry = get_meal_entry
    @create_meal_entry = create_meal_entry
    @update_meal_entry = update_meal_entry
    @destroy_meal_entry = destroy_meal_entry
    @copy_meals = copy_meals
    super()
  end

  def show
    date = parse_date(params[:date]) || Date.current
    render json: @get_diary.call(user_id: current_user.id, date:)
  end

  def show_entry
    render json: @get_meal_entry.call(params[:id], user_id: current_user.id)
  end

  def create_entry
    attrs = entry_attributes
    attrs[:occurred_on] = parse_date(attrs[:occurred_on]) || Date.current
    entry = @create_meal_entry.call(user_id: current_user.id, **attrs)
    render json: entry, status: :created
  end

  def update_entry
    render json: @update_meal_entry.call(params[:id], user_id: current_user.id, **entry_attributes)
  end

  def destroy_entry
    @destroy_meal_entry.call(params[:id], user_id: current_user.id)
    head :no_content
  end

  def copy
    from_date = parse_date(params.require(:from_date))
    to_date = parse_date(params.require(:to_date))
    entries = @copy_meals.call(
      user_id: current_user.id,
      from_date:,
      to_date:,
      meal_slot: params[:meal_slot].presence
    )
    render json: entries, status: :created
  end

  private

  def entry_attributes
    params.require(:entry).permit(
      :food_id, :occurred_on, :meal_slot, :name, :quantity, :unit,
      :calories, :protein_g, :carbs_g, :fat_g
    ).to_h.symbolize_keys
  end

  def parse_date(value)
    return nil if value.blank?

    Date.iso8601(value.to_s)
  rescue ArgumentError, Date::Error
    raise ::Nutrition::ValidationError, [ "Invalid date format (expected YYYY-MM-DD)" ]
  end
end
