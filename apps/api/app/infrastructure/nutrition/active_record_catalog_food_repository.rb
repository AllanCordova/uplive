# frozen_string_literal: true

module Nutrition
  class ActiveRecordCatalogFoodRepository
    include CatalogFoodRepository

    def search(query:, limit: 24)
      scope = CatalogFood.all
      term = query.to_s.strip.downcase
      if term.present?
        pattern = "%#{ActiveRecord::Base.sanitize_sql_like(term)}%"
        scope = scope.where("LOWER(name) LIKE :q OR LOWER(COALESCE(brand, '')) LIKE :q", q: pattern)
      end

      scope
        .order(Arel.sql("CASE WHEN image_url IS NOT NULL AND image_url <> '' THEN 0 ELSE 1 END ASC"))
        .order(synced_at: :desc, id: :asc)
        .limit(limit)
        .map { |row| to_external_food(row) }
    end

    def upsert_many(items)
      list = Array(items)
      return 0 if list.empty?

      now = Time.current
      rows = list.uniq(&:external_id).map do |item|
        {
          external_id: item.external_id.to_s.slice(0, 140),
          name: item.name.to_s.slice(0, 140),
          brand: item.brand&.slice(0, 100),
          image_url: item.image_url,
          serving_size: item.serving_size,
          serving_unit: item.serving_unit,
          calories: item.calories,
          protein_g: item.protein_g,
          carbs_g: item.carbs_g,
          fat_g: item.fat_g,
          synced_at: now,
          created_at: now,
          updated_at: now
        }
      end

      CatalogFood.upsert_all(rows, unique_by: :external_id, update_only: %i[
        name brand image_url serving_size serving_unit calories protein_g carbs_g fat_g synced_at
      ])
      rows.size
    end

    def count
      CatalogFood.count
    end

    private

    def to_external_food(row)
      ExternalFoodEntity.new(
        external_id: row.external_id,
        name: row.name,
        brand: row.brand,
        image_url: row.image_url,
        serving_size: row.serving_size,
        serving_unit: row.serving_unit,
        calories: row.calories,
        protein_g: row.protein_g,
        carbs_g: row.carbs_g,
        fat_g: row.fat_g
      )
    end
  end
end
