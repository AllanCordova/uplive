# frozen_string_literal: true

module Nutrition
  # Repository port for the shared local Open Food Facts catalog cache.
  module CatalogFoodRepository
    def search(query:, group: nil, limit: 24) = raise(NotImplementedError)
    def upsert_many(items) = raise(NotImplementedError)
    def count = raise(NotImplementedError)
  end
end
