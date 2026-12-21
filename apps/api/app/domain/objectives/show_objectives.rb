# frozen_string_literal: true

module Objectives
  class ShowObjectives
    def initialize(repository:)
      @repository = repository
    end

    def call(user_id:)
      @repository.find_or_create(user_id)
    end
  end
end
