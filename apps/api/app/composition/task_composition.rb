# frozen_string_literal: true

module TaskComposition
  module_function

  def repository
    Tasks::ActiveRecordTaskRepository.new
  end

  def list_tasks
    Tasks::ListTasks.new(repository:)
  end

  def show_task
    Tasks::ShowTask.new(repository:)
  end

  def create_task
    Tasks::CreateTask.new(repository:)
  end

  def update_task
    Tasks::UpdateTask.new(repository:)
  end

  def destroy_task
    Tasks::DestroyTask.new(repository:)
  end

  def destroy_all_tasks
    Tasks::DestroyAllTasks.new(repository:)
  end

  def reorder_tasks
    Tasks::ReorderTasks.new(repository:)
  end
end
