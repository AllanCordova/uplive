# frozen_string_literal: true

namespace :nutrition do
  desc "Load the curated staple food catalog"
  task seed_staples: :environment do
    saved = Nutrition::SeedStapleCatalog.new(
      catalog_repository: Nutrition::ActiveRecordCatalogFoodRepository.new
    ).call
    puts "Staple foods upserted: #{saved}"
  end
end
