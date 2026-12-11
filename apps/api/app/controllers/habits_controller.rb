class HabitsController < ApplicationController
  before_action :require_verified_email!

  rescue_from ::Habits::ValidationError do |error|
    render json: { errors: error.messages }, status: :unprocessable_content
  end

  rescue_from ::Habits::NotFoundError do |error|
    render json: { error: error.message }, status: :not_found
  end

  def initialize(
    list_habits: ::HabitComposition.list_habits,
    show_habit: ::HabitComposition.show_habit,
    create_habit: ::HabitComposition.create_habit,
    update_habit: ::HabitComposition.update_habit,
    destroy_habit: ::HabitComposition.destroy_habit,
    reorder_habits: ::HabitComposition.reorder_habits
  )
    @list_habits = list_habits
    @show_habit = show_habit
    @create_habit = create_habit
    @update_habit = update_habit
    @destroy_habit = destroy_habit
    @reorder_habits = reorder_habits
    super()
  end

  def index
    archived = ActiveModel::Type::Boolean.new.cast(params[:archived]) || false
    render json: @list_habits.call(user_id: current_user.id, archived:)
  end

  def show
    render json: @show_habit.call(params[:id], user_id: current_user.id)
  end

  def create
    habit = @create_habit.call(user_id: current_user.id, **habit_attributes)
    render json: habit, status: :created
  end

  def update
    render json: @update_habit.call(params[:id], user_id: current_user.id, **habit_attributes)
  end

  def destroy
    @destroy_habit.call(params[:id], user_id: current_user.id)
    head :no_content
  end

  def reorder
    ids = Array(params.require(:ids)).map(&:to_i)
    render json: @reorder_habits.call(ids, user_id: current_user.id)
  end

  private

  def habit_attributes
    params.require(:habit).permit(
      :title, :description, :color, :archived, :target_per_day, schedule_days: []
    ).to_h.symbolize_keys
  end
end
