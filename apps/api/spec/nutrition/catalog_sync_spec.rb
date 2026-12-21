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
    allow(catalog_repo).to receive(:search).with(query: "", group: nil, limit: 80).and_return([ whey ])
    allow(catalog_repo).to receive(:search).with(query: "whey", group: nil, limit: 80).and_return([ whey ])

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

  it "searches curated staples and hides packaged catalog rows" do
    repo = Nutrition::ActiveRecordCatalogFoodRepository.new
    Nutrition::SeedStapleCatalog.new(catalog_repository: repo).call
    repo.upsert_many([ whey ])

    rice = repo.search(query: "arroz", limit: 10)
    expect(rice.map(&:name).first).to eq("Arroz branco, cozido")
    expect(rice.map(&:name)).to include("Arroz branco, cru")
    expect(rice.map(&:external_id)).to all(start_with("staple:"))
    expect(repo.search(query: "file", limit: 5).map(&:name)).to eq([ "Filé bovino, grelhado" ])
    expect(repo.search(query: "whey", limit: 10)).to eq([])
    fruits = repo.search(query: "", group: "fruit", limit: 20)
    expect(fruits.map(&:name)).to include("Morango, unidade", "Abacate, unidade")
    expect(fruits.map(&:serving_unit)).to all(eq("unit"))
    banana = fruits.find { |item| item.external_id == "staple:banana-prata" }
    expect(banana.serving_size).to eq(1)
    expect(banana.calories).to eq(78)
    expect(repo.search(query: "queijo", group: "dairy", limit: 10).map(&:name)).to include("Queijo minas frescal")
    expect(repo.search(query: "alface", group: "salad", limit: 5).map(&:name)).to eq([ "Alface crespa, crua" ])

    cooked = rice.find { |item| item.name == "Arroz branco, cozido" }
    expect(Nutrition::MacroScaling.scale_food(food: cooked, quantity: 200)[:calories]).to eq(256.0)
  end
end
