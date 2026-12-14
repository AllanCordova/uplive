# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Nutrition local catalog search and gradual sync" do
  let(:whey) do
    Nutrition::ExternalFoodEntity.new(
      external_id: "789001", name: "Whey Concentrado", brand: "Growth",
      image_url: "https://images.openfoodfacts.org/whey.jpg",
      serving_size: 100.0, serving_unit: "g",
      calories: 400.0, protein_g: 80.0, carbs_g: 10.0, fat_g: 4.0
    )
  end

  it "serves browse and keyword searches strictly from the local catalog repository" do
    catalog_repo = instance_double(Nutrition::ActiveRecordCatalogFoodRepository)
    allow(catalog_repo).to receive(:search).with(query: "", limit: 24).and_return([ whey ])
    allow(catalog_repo).to receive(:search).with(query: "whey", limit: 24).and_return([ whey ])

    use_case = Nutrition::SearchExternalFoods.new(catalog_repository: catalog_repo)
    expect(use_case.call(query: "")).to eq([ whey ])
    expect(use_case.call(query: "whey")).to eq([ whey ])
  end

  it "syncs pages gradually with SyncCatalogFoods and continues past transient errors" do
    search_port = instance_double(Nutrition::OpenFoodFactsClient)
    catalog_repo = instance_double(Nutrition::ActiveRecordCatalogFoodRepository)
    allow(search_port).to receive(:search).with(query: "whey", page: 1, page_size: 24).and_return([ whey ])
    allow(search_port).to receive(:search).with(query: "arroz", page: 1, page_size: 24)
      .and_raise(Nutrition::ValidationError, [ "Timeout" ])
    allow(catalog_repo).to receive(:upsert_many).with([ whey ]).and_return(1)
    allow(catalog_repo).to receive(:count).and_return(1)

    summary = Nutrition::SyncCatalogFoods.new(
      search_port:, catalog_repository: catalog_repo, sleeper: ->(_) { }
    ).call(queries: %w[whey arroz], pages_per_query: 1, delay_seconds: 0)

    expect(summary).to eq(saved_total: 1, errors: 1, catalog_total: 1)
  end

  it "upserts and queries ActiveRecordCatalogFoodRepository idempotently with photo-first ordering" do
    repo = Nutrition::ActiveRecordCatalogFoodRepository.new
    no_photo = Nutrition::ExternalFoodEntity.new(
      external_id: "789002", name: "Whey Sem Foto", brand: "Gen", image_url: nil,
      serving_size: 100.0, serving_unit: "g", calories: 390.0, protein_g: 75.0, carbs_g: 12.0, fat_g: 4.0
    )

    expect(repo.upsert_many([ no_photo, whey ])).to eq(2)
    expect(repo.upsert_many([ whey ])).to eq(1)
    expect(repo.count).to eq(2)

    results = repo.search(query: "whey", limit: 10)
    expect(results.map(&:external_id)).to eq(%w[789001 789002])
  end
end
