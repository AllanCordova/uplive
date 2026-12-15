# frozen_string_literal: true

module Nutrition
  # Gradually syncs products from Open Food Facts into the local catalog_foods table.
  class SyncCatalogFoods
    DEFAULT_QUERIES = %w[
      arroz feijao frango ovos pao leite queijo iogurte aveia banana
      maca batata macarrao carne peixe atum whey proteina cafe azeite
      manteiga requeijao presunto peru tapioca cuscuz granola amendoim integral suco
      achocolatado biscoito chocolate tomate lentilha salmao tilapia patinho sardinha ravioli
      lasanha milho ervilha cenoura brocolis alface abacate morango manga mel
    ].freeze

    def initialize(search_port:, catalog_repository:, sleeper: ->(seconds) { sleep(seconds) })
      @search_port = search_port
      @catalog_repository = catalog_repository
      @sleeper = sleeper
    end

    def call(queries: DEFAULT_QUERIES, pages_per_query: 1, page_size: 24, delay_seconds: 1.5, &on_progress)
      saved_total = 0
      errors = 0

      Array(queries).each_with_index do |term, term_index|
        (1..pages_per_query).each do |page|
          count = sync_page(term:, page:, page_size:)
          saved_total += count
          on_progress&.call(
            term:, page:, fetched: count, saved_total:,
            catalog_total: @catalog_repository.count, error: nil
          )
        rescue ValidationError => e
          errors += 1
          on_progress&.call(
            term:, page:, fetched: 0, saved_total:,
            catalog_total: @catalog_repository.count, error: e.message
          )
          @sleeper.call([ delay_seconds * 2, 3.0 ].max)
        ensure
          last_step = (term_index == queries.length - 1) && (page == pages_per_query)
          @sleeper.call(delay_seconds) if delay_seconds.positive? && !last_step
        end
      end

      { saved_total:, errors:, catalog_total: @catalog_repository.count }
    end

    private

    def sync_page(term:, page:, page_size:)
      items = @search_port.search(query: term, page:, page_size:)
      @catalog_repository.upsert_many(items)
    end
  end
end
