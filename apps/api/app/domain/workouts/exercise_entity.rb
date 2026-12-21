# frozen_string_literal: true

module Workouts
  ExerciseEntity = Data.define(
    :id, :name, :measure_kind, :activity_kind, :muscle_group, :description, :gif_url,
    :supports_distance, :home, :custom, :archived, :created_at, :updated_at
  ) do
    def as_json(*) = to_h
  end
end
