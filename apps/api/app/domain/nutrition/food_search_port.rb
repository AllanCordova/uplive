# frozen_string_literal: true

module Nutrition
  # Port for searching external food databases (e.g., Open Food Facts).
  module FoodSearchPort
    def search(query:, page: 1, page_size: 24) = raise(NotImplementedError)
  end
end
