# frozen_string_literal: true

module Nutrition
  class SeedStapleCatalog
    def initialize(catalog_repository:)
      @catalog_repository = catalog_repository
    end

    def call
      @catalog_repository.upsert_many(StapleFoods.all)
    end
  end
end
