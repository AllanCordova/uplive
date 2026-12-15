class NutritionGoalsController < ApplicationController
  before_action :require_verified_email!

  rescue_from ::Nutrition::ValidationError do |error|
    render json: { errors: error.messages }, status: :unprocessable_content
  end

  def initialize(
    get_goal: ::NutritionComposition.get_goal,
    update_goal: ::NutritionComposition.update_goal
  )
    @get_goal = get_goal
    @update_goal = update_goal
    super()
  end

  def show
    render json: @get_goal.call(user_id: current_user.id)
  end

  def update
    attrs = params.require(:goal).permit(
      :calories_target, :protein_target_g, :carbs_target_g, :fat_target_g,
      :goal_direction, :weekly_rate_kg
    ).to_h.symbolize_keys
    render json: @update_goal.call(user_id: current_user.id, **attrs)
  end
end
