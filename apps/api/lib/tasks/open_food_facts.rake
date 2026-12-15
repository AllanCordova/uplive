# frozen_string_literal: true

require "json"

namespace :open_food_facts do
  STATE_PATH = Rails.root.join("tmp/open_food_facts_sync_state.json")

  desc "Gradually sync foods from Open Food Facts into local catalog_foods (BATCH=10 PAGES=1 DELAY=1.5 LOOP=false)"
  task sync: :environment do
    queries = ENV["QUERIES"].present? ? ENV["QUERIES"].split(",").map(&:strip).reject(&:empty?) : Nutrition::SyncCatalogFoods::DEFAULT_QUERIES
    batch_size = (ENV["BATCH"] || 10).to_i.clamp(1, queries.length)
    pages_per_query = (ENV["PAGES"] || 1).to_i.clamp(1, 10)
    page_size = (ENV["PAGE_SIZE"] || 24).to_i.clamp(1, 50)
    delay = (ENV["DELAY"] || 1.5).to_f
    loop_mode = ActiveModel::Type::Boolean.new.cast(ENV["LOOP"]) || false
    interval = (ENV["INTERVAL"] || 15).to_f

    syncer = NutritionComposition.sync_catalog_foods
    state = load_sync_state
    index = ENV.key?("OFFSET") ? ENV["OFFSET"].to_i % queries.length : state.fetch("next_index", 0) % queries.length
    page_offset = state.fetch("page_cycle", 1)

    loop do
      slice = (0...batch_size).map { |step| queries[(index + step) % queries.length] }
      puts "[OFF Sync] Batch starting at ##{index} (#{slice.join(', ')}) | local catalog: #{CatalogFood.count}"

      result = syncer.call(queries: slice, pages_per_query:, page_size:, delay_seconds: delay) do |progress|
        if progress[:error]
          puts "  ! #{progress[:term]} (p#{progress[:page]}): #{progress[:error]}"
        else
          puts "  ✓ #{progress[:term]} (p#{progress[:page]}): +#{progress[:fetched]} upserted (total: #{progress[:catalog_total]})"
        end
      end

      next_index = (index + batch_size) % queries.length
      page_offset += 1 if next_index <= index
      save_sync_state("next_index" => next_index, "page_cycle" => page_offset, "updated_at" => Time.current.iso8601)
      index = next_index

      puts "[OFF Sync] Batch done: #{result[:saved_total]} upserted, #{result[:errors]} errors, total local: #{result[:catalog_total]}"
      break unless loop_mode

      puts "[OFF Sync] Sleeping #{interval}s before next batch (Ctrl+C to stop)..."
      sleep(interval)
    end
  end

  desc "Show local Open Food Facts catalog stats"
  task status: :environment do
    total = CatalogFood.count
    with_images = CatalogFood.where.not(image_url: [ nil, "" ]).count
    state = load_sync_state
    puts "Local catalog_foods: #{total} (#{with_images} with photos)"
    puts "Next query index: #{state.fetch('next_index', 0)} / #{Nutrition::SyncCatalogFoods::DEFAULT_QUERIES.length}"
    puts "Last sync: #{state['updated_at'] || 'never'}"
  end

  def load_sync_state
    return {} unless File.exist?(STATE_PATH)

    JSON.parse(File.read(STATE_PATH))
  rescue JSON::ParserError
    {}
  end

  def save_sync_state(payload)
    FileUtils.mkdir_p(STATE_PATH.dirname)
    File.write(STATE_PATH, JSON.pretty_generate(payload))
  end
end
