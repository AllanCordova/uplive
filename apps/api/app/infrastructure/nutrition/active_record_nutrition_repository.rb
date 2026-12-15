# frozen_string_literal: true

module Nutrition
  class ActiveRecordNutritionRepository
    include NutritionRepository
    include NutritionMappers

    RECENT_LIMIT = 8

    def find_or_create_goal(user_id:)
      to_goal(NutritionGoal.find_or_create_by!(user_id:))
    end

    def update_goal(user_id:, **attributes)
      record = NutritionGoal.find_or_create_by!(user_id:)
      allowed = attributes.slice(
        :calories_target, :protein_target_g, :carbs_target_g, :fat_target_g,
        :goal_direction, :weekly_rate_kg
      )
      allowed[:weekly_rate_kg] = 0.0 if allowed[:goal_direction] == "maintain"
      record.assign_attributes(allowed)
      raise ValidationError, record.errors.full_messages unless record.save

      to_goal(record)
    end

    def list_foods(user_id:, query: nil, archived: false)
      scope = Food.where(user_id:).ordered
      scope = archived ? scope.where(archived: true) : scope.active
      if query.present?
        pattern = "%#{ActiveRecord::Base.sanitize_sql_like(query.to_s.strip.downcase)}%"
        scope = scope.where("LOWER(name) LIKE :q OR LOWER(COALESCE(brand, '')) LIKE :q", q: pattern)
      end

      recent_ids = recent_food_ids(user_id)
      rows = scope.to_a
      recent_order = recent_ids.each_with_index.to_h
      rows.sort_by! { |row| [ recent_order.fetch(row.id, RECENT_LIMIT + 1), row.name.downcase, row.id ] }
      rows.map { |row| to_food(row, recent: recent_order.key?(row.id)) }
    end

    def find_food(id, user_id:)
      to_food(Food.where(user_id:).find(id))
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Food with 'id'=#{id}"
    end

    def create_food(user_id:, **attributes)
      record = Food.new(food_attrs(attributes).merge(user_id:))
      raise ValidationError, record.errors.full_messages unless record.save

      to_food(record)
    end

    def update_food(id, user_id:, **attributes)
      record = Food.where(user_id:).find(id)
      record.assign_attributes(food_attrs(attributes, updating: true))
      raise ValidationError, record.errors.full_messages unless record.save

      to_food(record)
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Food with 'id'=#{id}"
    end

    def delete_food(id, user_id:)
      Food.where(user_id:).find(id).destroy!
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find Food with 'id'=#{id}"
    end

    def list_entries(user_id:, date:)
      MealEntry.where(user_id:).includes(:food).for_day(date).map { |row| to_entry(row) }
    end

    def list_entries_range(user_id:, start_date:, end_date:)
      MealEntry.where(user_id:, occurred_on: start_date..end_date)
        .order(:occurred_on, :position, :id)
        .map { |row| to_entry(row) }
    end

    def find_entry(id, user_id:)
      to_entry(MealEntry.where(user_id:).includes(:food).find(id))
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find MealEntry with 'id'=#{id}"
    end

    def create_entry(user_id:, **attributes)
      attrs = attributes.slice(
        :food_id, :occurred_on, :meal_slot, :name, :quantity, :unit,
        :calories, :protein_g, :carbs_g, :fat_g
      )
      attrs[:name] = attrs[:name].to_s.strip if attrs.key?(:name)
      record = MealEntry.new(attrs.merge(user_id:))
      raise ValidationError, record.errors.full_messages unless record.save

      to_entry(record)
    end

    def update_entry(id, user_id:, **attributes)
      record = MealEntry.where(user_id:).includes(:food).find(id)
      attrs = attributes.slice(:meal_slot, :name, :quantity, :unit, :calories, :protein_g, :carbs_g, :fat_g)
      attrs[:name] = attrs[:name].to_s.strip if attrs.key?(:name)

      if attrs.key?(:quantity) && !macro_keys_present?(attrs)
        scaled = if record.food
          MacroScaling.scale_food(food: record.food, quantity: attrs[:quantity])
        else
          MacroScaling.scale_entry(entry: record, quantity: attrs[:quantity])
        end
        attrs.merge!(scaled)
      end

      record.assign_attributes(attrs)
      raise ValidationError, record.errors.full_messages unless record.save

      to_entry(record)
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find MealEntry with 'id'=#{id}"
    end

    def delete_entry(id, user_id:)
      MealEntry.where(user_id:).find(id).destroy!
    rescue ActiveRecord::RecordNotFound
      raise NotFoundError, "Couldn't find MealEntry with 'id'=#{id}"
    end

    def copy_entries(user_id:, from_date:, to_date:, meal_slot: nil)
      scope = MealEntry.where(user_id:).includes(:food).for_day(from_date)
      scope = scope.where(meal_slot:) if meal_slot.present?

      MealEntry.transaction do
        scope.map do |source|
          cloned = MealEntry.create!(
            user_id:,
            food_id: source.food_id,
            occurred_on: to_date,
            meal_slot: source.meal_slot,
            name: source.name,
            quantity: source.quantity,
            unit: source.unit,
            calories: source.calories,
            protein_g: source.protein_g,
            carbs_g: source.carbs_g,
            fat_g: source.fat_g
          )
          to_entry(cloned)
        end
      end
    end

    private

    def recent_food_ids(user_id)
      MealEntry.where(user_id:)
        .where.not(food_id: nil)
        .group(:food_id)
        .order(Arel.sql("MAX(created_at) DESC"))
        .limit(RECENT_LIMIT)
        .pluck(:food_id)
    end

    def food_attrs(attributes, updating: false)
      allowed = %i[
        name brand serving_size serving_unit calories protein_g carbs_g fat_g
        source external_id image_url archived
      ]
      attrs = attributes.slice(*allowed)
      attrs[:name] = attrs[:name].to_s.strip if attrs.key?(:name)
      attrs[:brand] = attrs[:brand].to_s.strip.presence if attrs.key?(:brand)
      attrs[:image_url] = attrs[:image_url].to_s.strip.presence if attrs.key?(:image_url)
      attrs[:source] ||= "custom" unless updating
      attrs
    end

    def macro_keys_present?(attrs)
      (%i[calories protein_g carbs_g fat_g] & attrs.keys).any?
    end
  end
end
