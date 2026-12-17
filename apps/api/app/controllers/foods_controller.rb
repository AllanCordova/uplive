class FoodsController < ApplicationController
  before_action :require_verified_email!

  rescue_from ::Nutrition::ValidationError do |error|
    render json: { errors: error.messages }, status: :unprocessable_content
  end

  rescue_from ::Nutrition::NotFoundError do |error|
    render json: { error: error.message }, status: :not_found
  end

  def initialize(
    list_foods: ::NutritionComposition.list_foods,
    create_food: ::NutritionComposition.create_food,
    update_food: ::NutritionComposition.update_food,
    destroy_food: ::NutritionComposition.destroy_food,
    search_external_foods: ::NutritionComposition.search_external_foods
  )
    @list_foods = list_foods
    @create_food = create_food
    @update_food = update_food
    @destroy_food = destroy_food
    @search_external_foods = search_external_foods
    super()
  end

  def index
    archived = ActiveModel::Type::Boolean.new.cast(params[:archived]) || false
    render json: @list_foods.call(user_id: current_user.id, query: params[:q], archived:)
  end

  def search
    render json: @search_external_foods.call(query: params[:q], group: params[:group])
  end

  def create
    food = @create_food.call(user_id: current_user.id, **food_attributes)
    render json: food, status: :created
  end

  def update
    render json: @update_food.call(params[:id], user_id: current_user.id, **food_attributes)
  end

  def destroy
    @destroy_food.call(params[:id], user_id: current_user.id)
    head :no_content
  end

  private

  def food_attributes
    params.require(:food).permit(
      :name, :brand, :serving_size, :serving_unit,
      :calories, :protein_g, :carbs_g, :fat_g,
      :source, :external_id, :image_url, :archived
    ).to_h.symbolize_keys
  end
end
