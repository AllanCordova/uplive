class TasksController < ApplicationController
  before_action :set_task, only: %i[show update destroy]

  def index
    render json: Task.ordered
  end

  def show
    render json: @task
  end

  def create
    task = Task.new(task_params)
    if task.save
      render json: task, status: :created
    else
      render json: { errors: task.errors.full_messages }, status: :unprocessable_content
    end
  end

  def update
    if @task.update(task_params)
      render json: @task
    else
      render json: { errors: @task.errors.full_messages }, status: :unprocessable_content
    end
  end

  def destroy
    @task.destroy!
    head :no_content
  end

  def destroy_all
    Task.delete_all
    head :no_content
  end

  def reorder
    ids = Array(params.require(:ids)).map(&:to_i)
    Task.reorder!(ids)
    render json: Task.ordered
  end

  private

  def set_task
    @task = Task.find(params[:id])
  end

  def task_params
    params.require(:task).permit(:title, :description)
  end
end
