# frozen_string_literal: true

module Nutrition
  # Searches the shared local catalog_foods database populated by sync scripts.
  class SearchExternalFoods
    RESULT_LIMIT = 24

    def initialize(catalog_repository:)
      @catalog_repository = catalog_repository
    end

    def call(query: nil)
      term = query.to_s.strip
      return [] if term.length == 1

      @catalog_repository.search(query: term, limit: RESULT_LIMIT)
    end
  end
end
