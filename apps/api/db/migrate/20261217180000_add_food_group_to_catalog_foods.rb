# frozen_string_literal: true

class AddFoodGroupToCatalogFoods < ActiveRecord::Migration[8.1]
  def up
    add_column :catalog_foods, :food_group, :string
    add_index :catalog_foods, :food_group

    Nutrition::SeedStapleCatalog.new(
      catalog_repository: Nutrition::ActiveRecordCatalogFoodRepository.new
    ).call
  end

  def down
    remove_index :catalog_foods, :food_group
    remove_column :catalog_foods, :food_group
  end
end
