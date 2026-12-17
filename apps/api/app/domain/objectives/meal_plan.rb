# frozen_string_literal: true

module Objectives
  module MealPlan
    BASE = {
      "Breakfast" => [ [ "aveia-em-flocos", 40 ], [ "banana-prata", 1 ], [ "leite-integral", 200 ], [ "ovo-cozido", 50 ] ],
      "Lunch" => [ [ "arroz-branco-cozido", 150 ], [ "feijao-carioca-cozido", 100 ], [ "frango-peito-grelhado", 150 ], [ "azeite", 8 ] ],
      "Dinner" => [ [ "batata-doce-cozida", 180 ], [ "frango-peito-grelhado", 120 ], [ "feijao-preto-cozido", 80 ] ],
      "Snack" => [ [ "banana-prata", 1 ], [ "aveia-em-flocos", 20 ] ]
    }.freeze
    ORDER = [ "Breakfast", "Lunch", "Dinner", "Snack" ].freeze
    TAGS = {
      "frango-peito-grelhado" => %i[meat animal],
      "file-bovino-grelhado" => %i[meat red_meat animal],
      "ovo-cozido" => %i[animal egg],
      "leite-integral" => %i[animal lactose],
      "manteiga" => %i[animal lactose],
      "pure-de-batata" => %i[lactose],
      "pao-frances" => %i[gluten],
      "macarrao-cozido" => %i[gluten]
    }.freeze
    SUBSTITUTES = {
      "frango-peito-grelhado" => "lentilha-cozida",
      "file-bovino-grelhado" => "lentilha-cozida",
      "ovo-cozido" => "lentilha-cozida",
      "manteiga" => "azeite",
      "pure-de-batata" => "batata-doce-cozida",
      "pao-frances" => "batata-doce-cozida",
      "macarrao-cozido" => "arroz-branco-cozido"
    }.freeze

    module_function

    def build(calorie_target:, pattern:, avoid:, meals:)
      tags = blocked_tags(pattern, avoid)
      drafted = ORDER.first(meals.to_i == 4 ? 4 : 3).map { |name| { name:, items: resolve_items(BASE[name], tags) } }
      scale_to_target(drafted, calorie_target)
    end

    def blocked_tags(pattern, avoid)
      tags = []
      tags.push(:meat, :red_meat) if %w[vegetarian vegan].include?(pattern.to_s)
      tags.push(:animal, :egg, :lactose) if pattern.to_s == "vegan"
      tags << :lactose if Array(avoid).map(&:to_s).include?("lactose")
      tags << :gluten if Array(avoid).map(&:to_s).include?("gluten")
      tags << :red_meat if Array(avoid).map(&:to_s).include?("red_meat")
      tags.uniq
    end

    def resolve_items(pairs, tags)
      merged = {}
      pairs.each do |slug, grams|
        resolved = resolve_slug(slug, tags)
        next if resolved.nil?

        merged[resolved] = merged.fetch(resolved, 0) + grams
      end
      merged.map { |slug, grams| item_for(slug, grams) }
    end

    def resolve_slug(slug, tags)
      return slug if allowed?(slug, tags)

      replacement = SUBSTITUTES[slug]
      return replacement if replacement && allowed?(replacement, tags)

      nil
    end

    def allowed?(slug, tags)
      (TAGS[slug] || []).none? { |tag| tags.include?(tag) }
    end

    def scale_to_target(meals, calorie_target)
      total = meals.sum { |meal| meal[:items].sum { |item| item[:calories] } }
      return meals if total <= 0

      factor = (calorie_target.to_f / total).clamp(0.5, 2.5)
      meals.map do |meal|
        meal.merge(items: meal[:items].map { |item| item_for(item[:slug], scaled_amount(item, factor)) })
      end
    end

    def scaled_amount(item, factor)
      if item[:unit] == "unit"
        ((item[:quantity] * factor * 2).round / 2.0).clamp(0.5, 4)
      else
        (item[:quantity] * factor).round.clamp(5, 800)
      end
    end

    def item_for(slug, grams)
      food = staple(slug)
      ratio = grams.to_f / food.serving_size.to_f
      {
        slug:,
        name: food.name,
        quantity: grams,
        unit: food.serving_unit,
        calories: (food.calories.to_f * ratio).round(1),
        protein_g: (food.protein_g.to_f * ratio).round(1),
        carbs_g: (food.carbs_g.to_f * ratio).round(1),
        fat_g: (food.fat_g.to_f * ratio).round(1)
      }
    end

    def staple(slug)
      Nutrition::StapleFoods.all.find { |food| food.external_id == "staple:#{slug}" } ||
        raise(KeyError, slug)
    end
  end
end
