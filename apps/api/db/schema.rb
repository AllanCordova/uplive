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

ActiveRecord::Schema[8.1].define(version: 2026_12_11_200100) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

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
    t.index ["user_id", "archived"], name: "index_habits_on_user_id_and_archived"
    t.index ["user_id", "position"], name: "index_habits_on_user_id_and_position"
    t.index ["user_id"], name: "index_habits_on_user_id"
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
    t.index ["email"], name: "index_users_on_email", unique: true
  end

  add_foreign_key "habit_check_ins", "habits"
  add_foreign_key "habits", "users"
  add_foreign_key "sessions", "users"
  add_foreign_key "tasks", "users"
end
