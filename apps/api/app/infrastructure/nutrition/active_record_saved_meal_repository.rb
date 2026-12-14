# frozen_string_literal: true

module Nutrition
  class ActiveRecordSavedMealRepository
    include SavedMealRepository
    include NutritionMappers

    def list_saved_meals(user_id:)
      SavedMeal.where(user_id:)
        .ordered
        .includes(saved_meal_items: :food)
        .map { |row| to_saved_meal(row) }
    end

    def find_saved_meal(id, user_id:)
      record = SavedMeal.where(user_id:).includes(saved_meal_items: :food).find(id)
      to_saved_meal(record)
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find SavedMeal with 'id'=#{id}"
    end

    def create_saved_meal(user_id:, name:, notes:, default_servings:, items:)
      record = SavedMeal.transaction do
        meal = SavedMeal.new(user_id:, name:, notes:, default_servings:)
        raise ValidationError, meal.errors.full_messages unless meal.save

        replace_items!(meal, items)
        meal
      end
      to_saved_meal(SavedMeal.includes(saved_meal_items: :food).find(record.id))
    end

    def update_saved_meal(id, user_id:, name:, notes:, default_servings:, items:)
      record = SavedMeal.where(user_id:).find(id)
      SavedMeal.transaction do
        record.assign_attributes(name:, notes:, default_servings:)
        raise ValidationError, record.errors.full_messages unless record.save

        replace_items!(record, items)
      end
      to_saved_meal(SavedMeal.includes(saved_meal_items: :food).find(record.id))
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find SavedMeal with 'id'=#{id}"
    end

    def delete_saved_meal(id, user_id:)
      SavedMeal.where(user_id:).find(id).destroy!
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find SavedMeal with 'id'=#{id}"
    end

    def create_entries_batch(user_id:, occurred_on:, meal_slot:, items:)
      MealEntry.transaction do
        items.map do |item|
          entry = MealEntry.new(
            user_id:, occurred_on:, meal_slot:,
            food_id: item[:food_id],
            name: item[:name],
            quantity: item[:quantity],
            unit: item[:unit],
            calories: item[:calories],
            protein_g: item[:protein_g],
            carbs_g: item[:carbs_g],
            fat_g: item[:fat_g]
          )
          raise ValidationError, entry.errors.full_messages unless entry.save

          to_entry(entry)
        end
      end
    end

    private

    def replace_items!(meal, items)
      meal.saved_meal_items.destroy_all
      items.each_with_index do |item, index|
        record = meal.saved_meal_items.build(item.merge(position: item.fetch(:position, index)))
        raise ValidationError, record.errors.full_messages unless record.save
      end
    end

    def to_saved_meal(row)
      items = row.saved_meal_items.map { |item| to_saved_meal_item(item) }
      SavedMealEntity.new(
        id: row.id,
        name: row.name,
        notes: row.notes,
        default_servings: row.default_servings,
        items:,
        totals: MacroScaling.sum_entries(items),
        per_serving: MacroScaling.per_serving(items, default_servings: row.default_servings),
        created_at: row.created_at,
        updated_at: row.updated_at
      )
    end

    def to_saved_meal_item(row)
      SavedMealItemEntity.new(
        id: row.id,
        food_id: row.food_id,
        name: row.name,
        image_url: row.food&.image_url,
        quantity: row.quantity,
        unit: row.unit,
        calories: row.calories,
        protein_g: row.protein_g,
        carbs_g: row.carbs_g,
        fat_g: row.fat_g,
        position: row.position
      )
    end
  end
end
