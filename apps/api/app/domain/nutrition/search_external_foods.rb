# frozen_string_literal: true

module Nutrition
  class SearchExternalFoods
    MIN_QUERY_LENGTH = 2

    def initialize(search_port:)
      @search_port = search_port
    end

    def call(query: nil)
      term = query.to_s.strip
      return [] if term.length == 1

      @search_port.search(query: term)
    end
  end
end
