# frozen_string_literal: true

module Workouts
  # Default library so the exercise picker is never empty for a new user.
  module StarterExercises
    module_function

    def ensure_for!(user_id:)
      if Exercise.where(user_id:).exists?
        fill_missing_gifs!(user_id:)
        replace_off_pattern_gifs!(user_id:)
        sync_catalog!(user_id:)
      else
        StarterCatalog.entries.each { |entry| Exercise.create!(user_id:, custom: false, **catalog_attrs(entry)) }
      end
    end

    def fill_missing_gifs!(user_id:)
      Exercise.where(user_id:, gif_url: [ nil, "" ]).find_each do |exercise|
        gif_url = StarterCatalog.gif_for(exercise.name)
        exercise.update!(gif_url:) if gif_url.present?
      end
    end

    def replace_off_pattern_gifs!(user_id:)
      Exercise.where(user_id:).where("gif_url LIKE ?", "%wikimedia.org%").find_each do |exercise|
        exercise.update!(gif_url: StarterCatalog.gif_for(exercise.name))
      end
    end

    def sync_catalog!(user_id:)
      existing = Exercise.where(user_id:).index_by(&:name)
      StarterCatalog.entries.each do |entry|
        attrs = catalog_attrs(entry).merge(custom: false)
        record = existing[entry[:name]]
        record ? record.update!(attrs.except(:name)) : Exercise.create!(user_id:, **attrs)
      end
    end

    def catalog_attrs(entry)
      entry.slice(
        :name, :measure_kind, :activity_kind, :muscle_group, :description, :gif_url, :supports_distance, :home
      )
    end
  end
end
