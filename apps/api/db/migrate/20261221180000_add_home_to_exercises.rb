# frozen_string_literal: true

class AddHomeToExercises < ActiveRecord::Migration[8.1]
  GYM_NAMES = [
    "hip thrust", "leg extension", "bulgarian split squat", "hip abduction", "cable glute kickback"
  ].freeze
  HOME_NAMES = [
    "bodyweight squat", "step-up", "wall sit", "glute bridge", "single-leg glute bridge",
    "single-leg romanian deadlift", "sliding leg curl", "side-lying leg raise", "donkey kick",
    "push-up", "incline push-up", "superman pull", "inverted row", "pike push-up",
    "reverse snow angel", "chair dip", "crunch", "dead bug"
  ].freeze

  def change
    add_column :exercises, :home, :boolean, default: false, null: false

    reversible do |dir|
      dir.up do
        promote(GYM_NAMES + HOME_NAMES)
        mark_home(HOME_NAMES)
      end
    end
  end

  private

  def promote(names)
    execute(sanitize([ "UPDATE exercises SET custom = FALSE WHERE LOWER(name) IN (?)", names ]))
  end

  def mark_home(names)
    execute(sanitize([ "UPDATE exercises SET home = TRUE WHERE LOWER(name) IN (?)", names ]))
  end

  def sanitize(statement)
    ActiveRecord::Base.sanitize_sql_array(statement)
  end
end
