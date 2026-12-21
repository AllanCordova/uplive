class TeacherUsersController < ApplicationController
  before_action :require_teacher!

  rescue_from ::Teacher::NotFoundError do |error|
    render json: { error: error.message }, status: :not_found
  end

  rescue_from ::Habits::ValidationError do |error|
    render json: { errors: error.messages }, status: :unprocessable_content
  end

  def initialize(
    list_users: ::TeacherComposition.list_users,
    show_user: ::TeacherComposition.show_user,
    list_user_exercises: ::TeacherComposition.list_user_exercises,
    list_user_habits: ::TeacherComposition.list_user_habits,
    create_access_link: ::TeacherComposition.create_access_link
  )
    @list_users = list_users
    @show_user = show_user
    @list_user_exercises = list_user_exercises
    @list_user_habits = list_user_habits
    @create_access_link = create_access_link
    super()
  end

  def index
    render json: @list_users.call
  end

  def show
    render json: @show_user.call(params[:id])
  end

  def exercises
    render json: @list_user_exercises.call(params[:id])
  end

  def habits
    render json: @list_user_habits.call(params[:id], today: ::Habits::ClientToday.call(params[:today]))
  end

  def access_link
    render json: @create_access_link.call(params[:id]), status: :created
  end
end
