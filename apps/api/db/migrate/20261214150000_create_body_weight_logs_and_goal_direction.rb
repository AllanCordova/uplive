class CreateBodyWeightLogsAndGoalDirection < ActiveRecord::Migration[8.1]
  def change
    create_table :body_weight_logs do |t|
      t.references :user, null: false, foreign_key: true
      t.date :occurred_on, null: false
      t.decimal :weight_kg, precision: 6, scale: 2, null: false
      t.text :notes

      t.timestamps
    end

    add_index :body_weight_logs, %i[user_id occurred_on], unique: true

    add_column :nutrition_goals, :goal_direction, :string, null: false, default: "maintain"
    add_column :nutrition_goals, :weekly_rate_kg, :decimal, precision: 4, scale: 2, null: false, default: 0.0
  end
end
