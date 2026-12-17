# frozen_string_literal: true

class CreateObjectiveProfiles < ActiveRecord::Migration[8.1]
  def up
    create_table :objective_profiles do |t|
      t.references :user, null: false, foreign_key: true, index: { unique: true }
      t.string :status, null: false, default: "pending"
      t.jsonb :answers, null: false, default: {}
      t.timestamps
    end

    execute <<~SQL.squish
      INSERT INTO objective_profiles (user_id, status, answers, created_at, updated_at)
      SELECT id, 'dismissed', '{}'::jsonb, NOW(), NOW() FROM users
    SQL
  end

  def down
    drop_table :objective_profiles
  end
end
