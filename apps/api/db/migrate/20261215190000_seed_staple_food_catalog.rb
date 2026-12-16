# frozen_string_literal: true

class SeedStapleFoodCatalog < ActiveRecord::Migration[8.1]
  def up
    Nutrition::SeedStapleCatalog.new(
      catalog_repository: Nutrition::ActiveRecordCatalogFoodRepository.new
    ).call
  end

  def down
    CatalogFood.where("external_id LIKE ?", "staple:%").delete_all
  end
end
