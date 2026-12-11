class TasksController < ApplicationController
  before_action :require_verified_email!

  rescue_from ::Tasks::ValidationError do |error|
    render json: { errors: error.messages }, status: :unprocessable_content
  end

  rescue_from ::Tasks::NotFoundError do |error|
    render json: { error: error.message }, status: :not_found
  end

  def initialize(
    list_tasks: ::TaskComposition.list_tasks,
    show_task: ::TaskComposition.show_task,
    create_task: ::TaskComposition.create_task,
    update_task: ::TaskComposition.update_task,
    destroy_task: ::TaskComposition.destroy_task,
    destroy_all_tasks: ::TaskComposition.destroy_all_tasks,
    reorder_tasks: ::TaskComposition.reorder_tasks
  )
    @list_tasks = list_tasks
    @show_task = show_task
    @create_task = create_task
    @update_task = update_task
    @destroy_task = destroy_task
    @destroy_all_tasks = destroy_all_tasks
    @reorder_tasks = reorder_tasks
    super()
  end

  def index
    query = ::Tasks::ListQuery.from_params(list_params)
    render json: @list_tasks.call(user_id: current_user.id, query:)
  end

  def show
    render json: @show_task.call(params[:id], user_id: current_user.id)
  end

  def create
    task = @create_task.call(user_id: current_user.id, **task_attributes)
    render json: task, status: :created
  end

  def update
    render json: @update_task.call(params[:id], user_id: current_user.id, **task_attributes)
  end

  def destroy
    @destroy_task.call(params[:id], user_id: current_user.id)
    head :no_content
  end

  def destroy_all
    @destroy_all_tasks.call(user_id: current_user.id)
    head :no_content
  end

  def reorder
    ids = Array(params.require(:ids)).map(&:to_i)
    render json: @reorder_tasks.call(ids, user_id: current_user.id)
  end

  private

  def list_params
    params.permit(:status, :priority, :starred, :due, :due_before, :due_after, :sort)
  end

  def task_attributes
    params.require(:task).permit(
      :title, :description, :status, :due_at, :priority, :starred, :color
    ).to_h.symbolize_keys
  end
end
