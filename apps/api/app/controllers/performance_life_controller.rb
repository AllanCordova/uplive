class PerformanceLifeController < ApplicationController
  before_action :require_verified_email!

  rescue_from ::Performance::ValidationError do |error|
    render json: { errors: error.messages }, status: :unprocessable_content
  end

  def initialize(
    get_life_picture: ::PerformanceComposition.get_life_picture,
    rename_season: ::PerformanceComposition.rename_season,
    close_season: ::PerformanceComposition.close_season,
    set_vitality_habits: ::PerformanceComposition.set_vitality_habits
  )
    @get_life_picture = get_life_picture
    @rename_season = rename_season
    @close_season = close_season
    @set_vitality_habits = set_vitality_habits
    super()
  end

  def show
    render json: @get_life_picture.call(user_id: current_user.id, today:)
  end

  def update
    render json: @rename_season.call(user_id: current_user.id, id: params[:id].to_i, name: season_name, today:)
  end

  def close
    render json: @close_season.call(user_id: current_user.id, id: params[:id].to_i, today:)
  end

  def update_habits
    render json: @set_vitality_habits.call(
      user_id: current_user.id, habit_ids: Array(params[:habit_ids]), today:
    )
  end

  private

  def today
    return Date.current if params[:today].blank?

    Date.iso8601(params[:today].to_s)
  rescue ArgumentError, Date::Error
    raise ::Performance::ValidationError, [ "Invalid date format (expected YYYY-MM-DD)" ]
  end

  def season_name
    params.require(:season).permit(:name)[:name]
  end
end
