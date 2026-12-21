# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_12_21_180000) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "access_links", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "token_digest", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["token_digest"], name: "index_access_links_on_token_digest", unique: true
    t.index ["user_id"], name: "index_access_links_on_user_id", unique: true
  end

  create_table "body_weight_logs", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.date "occurred_on", null: false
    t.decimal "weight_kg", precision: 6, scale: 2, null: false
    t.text "notes"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id", "occurred_on"], name: "index_body_weight_logs_on_user_id_and_occurred_on", unique: true
    t.index ["user_id"], name: "index_body_weight_logs_on_user_id"
  end

  create_table "catalog_foods", force: :cascade do |t|
    t.string "external_id", null: false
    t.string "name", null: false
    t.string "brand"
    t.string "image_url"
    t.decimal "serving_size", precision: 8, scale: 2, default: "100.0", null: false
    t.string "serving_unit", default: "g", null: false
    t.decimal "calories", precision: 8, scale: 1, default: "0.0", null: false
    t.decimal "protein_g", precision: 8, scale: 1, default: "0.0", null: false
    t.decimal "carbs_g", precision: 8, scale: 1, default: "0.0", null: false
    t.decimal "fat_g", precision: 8, scale: 1, default: "0.0", null: false
    t.datetime "synced_at", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "food_group"
    t.index ["external_id"], name: "index_catalog_foods_on_external_id", unique: true
    t.index ["food_group"], name: "index_catalog_foods_on_food_group"
    t.index ["synced_at"], name: "index_catalog_foods_on_synced_at"
  end

  create_table "exercises", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "name", null: false
    t.string "measure_kind", default: "weight_reps", null: false
    t.boolean "archived", default: false, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "muscle_group", default: "other", null: false
    t.text "description"
    t.string "gif_url"
    t.string "activity_kind", default: "strength", null: false
    t.boolean "supports_distance", default: false, null: false
    t.boolean "custom", default: true, null: false
    t.boolean "home", default: false, null: false
    t.index ["user_id", "name"], name: "index_exercises_on_user_id_and_name"
    t.index ["user_id"], name: "index_exercises_on_user_id"
  end

  create_table "foods", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "name", null: false
    t.string "brand"
    t.decimal "serving_size", precision: 8, scale: 2, default: "100.0", null: false
    t.string "serving_unit", default: "g", null: false
    t.decimal "calories", precision: 8, scale: 2, default: "0.0", null: false
    t.decimal "protein_g", precision: 7, scale: 2, default: "0.0", null: false
    t.decimal "carbs_g", precision: 7, scale: 2, default: "0.0", null: false
    t.decimal "fat_g", precision: 7, scale: 2, default: "0.0", null: false
    t.string "source", default: "custom", null: false
    t.string "external_id"
    t.boolean "archived", default: false, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "image_url"
    t.index ["user_id", "archived"], name: "index_foods_on_user_id_and_archived"
    t.index ["user_id", "external_id"], name: "index_foods_on_user_id_and_external_id"
    t.index ["user_id", "name"], name: "index_foods_on_user_id_and_name"
    t.index ["user_id"], name: "index_foods_on_user_id"
  end

  create_table "habit_check_ins", force: :cascade do |t|
    t.bigint "habit_id", null: false
    t.date "occurred_on", null: false
    t.integer "count", default: 0, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["habit_id", "occurred_on"], name: "index_habit_check_ins_on_habit_id_and_occurred_on", unique: true
    t.index ["habit_id"], name: "index_habit_check_ins_on_habit_id"
  end

  create_table "habits", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "title", null: false
    t.text "description"
    t.string "color", default: "none", null: false
    t.integer "schedule_days", default: [], null: false, array: true
    t.boolean "archived", default: false, null: false
    t.integer "position", default: 0, null: false
    t.integer "target_per_day", default: 1, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "category", default: "general", null: false
    t.index ["user_id", "archived"], name: "index_habits_on_user_id_and_archived"
    t.index ["user_id", "category"], name: "index_habits_on_user_id_and_category"
    t.index ["user_id", "position"], name: "index_habits_on_user_id_and_position"
    t.index ["user_id"], name: "index_habits_on_user_id"
  end

  create_table "meal_entries", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.bigint "food_id"
    t.date "occurred_on", null: false
    t.string "meal_slot", null: false
    t.string "name", null: false
    t.decimal "quantity", precision: 8, scale: 2, default: "1.0", null: false
    t.string "unit", default: "serving", null: false
    t.decimal "calories", precision: 8, scale: 2, default: "0.0", null: false
    t.decimal "protein_g", precision: 7, scale: 2, default: "0.0", null: false
    t.decimal "carbs_g", precision: 7, scale: 2, default: "0.0", null: false
    t.decimal "fat_g", precision: 7, scale: 2, default: "0.0", null: false
    t.integer "position", default: 0, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["food_id"], name: "index_meal_entries_on_food_id"
    t.index ["user_id", "occurred_on", "meal_slot"], name: "index_meal_entries_on_user_id_and_occurred_on_and_meal_slot"
    t.index ["user_id", "occurred_on"], name: "index_meal_entries_on_user_id_and_occurred_on"
    t.index ["user_id"], name: "index_meal_entries_on_user_id"
  end

  create_table "nutrition_goals", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.integer "calories_target", default: 2000, null: false
    t.decimal "protein_target_g", precision: 6, scale: 1, default: "150.0", null: false
    t.decimal "carbs_target_g", precision: 6, scale: 1, default: "200.0", null: false
    t.decimal "fat_target_g", precision: 6, scale: 1, default: "65.0", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "goal_direction", default: "maintain", null: false
    t.decimal "weekly_rate_kg", precision: 4, scale: 2, default: "0.0", null: false
    t.index ["user_id"], name: "index_nutrition_goals_on_user_id", unique: true
  end

  create_table "objective_profiles", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "status", default: "pending", null: false
    t.jsonb "answers", default: {}, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id"], name: "index_objective_profiles_on_user_id", unique: true
  end

  create_table "performance_seasons", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "name", null: false
    t.date "started_on", null: false
    t.integer "length_days", default: 90, null: false
    t.string "status", default: "active", null: false
    t.date "closed_on"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id"], name: "index_one_active_performance_season_per_user", unique: true, where: "((status)::text = 'active'::text)"
    t.index ["user_id"], name: "index_performance_seasons_on_user_id"
  end

  create_table "performance_settings", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "sex"
    t.integer "age_years"
    t.decimal "height_cm", precision: 5, scale: 1
    t.boolean "include_workout_calories_in_target", default: false, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id"], name: "index_performance_settings_on_user_id", unique: true
  end

  create_table "routine_exercises", force: :cascade do |t|
    t.bigint "routine_id", null: false
    t.bigint "exercise_id", null: false
    t.integer "position", default: 0, null: false
    t.integer "target_sets", default: 3, null: false
    t.integer "target_reps"
    t.decimal "target_weight", precision: 8, scale: 2
    t.integer "target_duration_seconds"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.integer "target_intensity"
    t.decimal "target_distance_km", precision: 8, scale: 2
    t.index ["exercise_id"], name: "index_routine_exercises_on_exercise_id"
    t.index ["routine_id", "position"], name: "index_routine_exercises_on_routine_id_and_position"
    t.index ["routine_id"], name: "index_routine_exercises_on_routine_id"
  end

  create_table "routines", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "name", null: false
    t.text "notes"
    t.integer "position", default: 0, null: false
    t.boolean "archived", default: false, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.integer "schedule_days", default: [], null: false, array: true
    t.boolean "repeats", default: true, null: false
    t.string "cover_url"
    t.bigint "habit_id"
    t.index ["habit_id"], name: "index_routines_on_habit_id"
    t.index ["user_id", "position"], name: "index_routines_on_user_id_and_position"
    t.index ["user_id"], name: "index_routines_on_user_id"
  end

  create_table "saved_meal_items", force: :cascade do |t|
    t.bigint "saved_meal_id", null: false
    t.bigint "food_id"
    t.string "name", null: false
    t.decimal "quantity", precision: 8, scale: 2, null: false
    t.string "unit", default: "g", null: false
    t.decimal "calories", precision: 8, scale: 1, default: "0.0", null: false
    t.decimal "protein_g", precision: 8, scale: 1, default: "0.0", null: false
    t.decimal "carbs_g", precision: 8, scale: 1, default: "0.0", null: false
    t.decimal "fat_g", precision: 8, scale: 1, default: "0.0", null: false
    t.integer "position", default: 0, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["food_id"], name: "index_saved_meal_items_on_food_id"
    t.index ["saved_meal_id", "position"], name: "index_saved_meal_items_on_saved_meal_id_and_position"
    t.index ["saved_meal_id"], name: "index_saved_meal_items_on_saved_meal_id"
  end

  create_table "saved_meals", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "name", null: false
    t.text "notes"
    t.decimal "default_servings", precision: 8, scale: 2, default: "1.0", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id", "name"], name: "index_saved_meals_on_user_id_and_name"
    t.index ["user_id"], name: "index_saved_meals_on_user_id"
  end

  create_table "season_reports", force: :cascade do |t|
    t.bigint "performance_season_id", null: false
    t.integer "strength"
    t.integer "agility"
    t.integer "vitality"
    t.integer "discipline"
    t.integer "strength_rise"
    t.integer "agility_rise"
    t.integer "vitality_rise"
    t.integer "discipline_rise"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["performance_season_id"], name: "index_season_reports_on_performance_season_id", unique: true
  end

  create_table "session_exercises", force: :cascade do |t|
    t.bigint "workout_session_id", null: false
    t.bigint "exercise_id"
    t.string "exercise_name", null: false
    t.string "measure_kind", null: false
    t.integer "position", default: 0, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.boolean "supports_distance", default: false, null: false
    t.index ["exercise_id"], name: "index_session_exercises_on_exercise_id"
    t.index ["workout_session_id", "position"], name: "index_session_exercises_on_workout_session_id_and_position"
    t.index ["workout_session_id"], name: "index_session_exercises_on_workout_session_id"
  end

  create_table "session_sets", force: :cascade do |t|
    t.bigint "session_exercise_id", null: false
    t.integer "position", default: 0, null: false
    t.decimal "weight", precision: 8, scale: 2
    t.integer "reps"
    t.integer "duration_seconds"
    t.boolean "completed", default: false, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.integer "intensity"
    t.decimal "distance_km", precision: 8, scale: 2
    t.index ["session_exercise_id", "position"], name: "index_session_sets_on_session_exercise_id_and_position"
    t.index ["session_exercise_id"], name: "index_session_sets_on_session_exercise_id"
  end

  create_table "sessions", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "token_digest", null: false
    t.datetime "expires_at", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["token_digest"], name: "index_sessions_on_token_digest", unique: true
    t.index ["user_id"], name: "index_sessions_on_user_id"
  end

  create_table "sport_milestones", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "activity_name", null: false
    t.string "title", null: false
    t.decimal "distance_km", precision: 8, scale: 2
    t.integer "duration_seconds"
    t.string "status", default: "open", null: false
    t.date "completed_on"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id"], name: "index_sport_milestones_on_user_id"
  end

  create_table "tasks", force: :cascade do |t|
    t.string "title", null: false
    t.text "description"
    t.integer "position", default: 0, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id", null: false
    t.string "status", default: "pending", null: false
    t.datetime "completed_at"
    t.datetime "due_at"
    t.string "priority", default: "none", null: false
    t.boolean "starred", default: false, null: false
    t.string "color", default: "none", null: false
    t.index ["user_id", "due_at"], name: "index_tasks_on_user_id_and_due_at"
    t.index ["user_id", "position"], name: "index_tasks_on_user_id_and_position"
    t.index ["user_id", "priority"], name: "index_tasks_on_user_id_and_priority"
    t.index ["user_id", "starred"], name: "index_tasks_on_user_id_and_starred"
    t.index ["user_id", "status"], name: "index_tasks_on_user_id_and_status"
    t.index ["user_id"], name: "index_tasks_on_user_id"
  end

  create_table "users", force: :cascade do |t|
    t.string "name", null: false
    t.string "email", null: false
    t.string "password_digest", null: false
    t.datetime "email_verified_at"
    t.string "email_verification_digest"
    t.datetime "email_verification_sent_at"
    t.string "password_reset_digest"
    t.datetime "password_reset_sent_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "role", default: "member", null: false
    t.index ["email"], name: "index_users_on_email", unique: true
    t.index ["role"], name: "index_users_on_role"
  end

  create_table "vitality_habit_links", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.bigint "habit_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["habit_id"], name: "index_vitality_habit_links_on_habit_id"
    t.index ["user_id", "habit_id"], name: "index_vitality_habit_links_on_user_id_and_habit_id", unique: true
    t.index ["user_id"], name: "index_vitality_habit_links_on_user_id"
  end

  create_table "workout_rest_days", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.date "occurred_on", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id", "occurred_on"], name: "index_workout_rest_days_on_user_id_and_occurred_on", unique: true
    t.index ["user_id"], name: "index_workout_rest_days_on_user_id"
  end

  create_table "workout_sessions", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.bigint "routine_id"
    t.string "name", null: false
    t.string "status", default: "in_progress", null: false
    t.date "occurred_on", null: false
    t.datetime "started_at", null: false
    t.datetime "completed_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.bigint "linked_habit_id"
    t.boolean "habit_incremented", default: false, null: false
    t.index ["linked_habit_id"], name: "index_workout_sessions_on_linked_habit_id"
    t.index ["routine_id"], name: "index_workout_sessions_on_routine_id"
    t.index ["user_id", "occurred_on"], name: "index_workout_sessions_on_user_id_and_occurred_on"
    t.index ["user_id", "status"], name: "index_workout_sessions_on_user_id_and_status"
    t.index ["user_id"], name: "index_workout_sessions_on_user_id"
  end

  add_foreign_key "access_links", "users"
  add_foreign_key "body_weight_logs", "users"
  add_foreign_key "exercises", "users"
  add_foreign_key "foods", "users"
  add_foreign_key "habit_check_ins", "habits"
  add_foreign_key "habits", "users"
  add_foreign_key "meal_entries", "foods", on_delete: :nullify
  add_foreign_key "meal_entries", "users"
  add_foreign_key "nutrition_goals", "users"
  add_foreign_key "objective_profiles", "users"
  add_foreign_key "performance_seasons", "users"
  add_foreign_key "performance_settings", "users"
  add_foreign_key "routine_exercises", "exercises"
  add_foreign_key "routine_exercises", "routines"
  add_foreign_key "routines", "habits", on_delete: :nullify
  add_foreign_key "routines", "users"
  add_foreign_key "saved_meal_items", "foods", on_delete: :nullify
  add_foreign_key "saved_meal_items", "saved_meals"
  add_foreign_key "saved_meals", "users"
  add_foreign_key "season_reports", "performance_seasons"
  add_foreign_key "session_exercises", "exercises"
  add_foreign_key "session_exercises", "workout_sessions"
  add_foreign_key "session_sets", "session_exercises"
  add_foreign_key "sessions", "users"
  add_foreign_key "sport_milestones", "users"
  add_foreign_key "tasks", "users"
  add_foreign_key "vitality_habit_links", "habits"
  add_foreign_key "vitality_habit_links", "users"
  add_foreign_key "workout_rest_days", "users"
  add_foreign_key "workout_sessions", "habits", column: "linked_habit_id", on_delete: :nullify
  add_foreign_key "workout_sessions", "routines"
  add_foreign_key "workout_sessions", "users"
end
