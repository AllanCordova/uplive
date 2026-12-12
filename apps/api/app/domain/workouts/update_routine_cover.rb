# frozen_string_literal: true

module Workouts
  class UpdateRoutineCover
    def initialize(repository:, store:)
      @repository = repository
      @store = store
    end

    def call(id, user_id:, upload:, base_url:)
      @repository.find_routine(id, user_id:)
      filename = @store.store!(upload)
      @repository.update_routine_cover(id, user_id:, cover_url: "#{base_url}/routine_covers/#{filename}")
    end
  end
end
