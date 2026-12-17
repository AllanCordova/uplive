# frozen_string_literal: true

module Nutrition
  # Searches the shared local catalog_foods database populated by sync scripts.
  class SearchExternalFoods
    RESULT_LIMIT = 80

    def initialize(catalog_repository:)
      @catalog_repository = catalog_repository
    end

    def call(query: nil, group: nil)
      chosen = group.to_s.presence
      if chosen && StapleFoods::GROUPS.exclude?(chosen)
        raise ValidationError, [ "Unknown food group" ]
      end

      @catalog_repository.search(query: query.to_s.strip, group: chosen, limit: RESULT_LIMIT)
    end
  end
end
