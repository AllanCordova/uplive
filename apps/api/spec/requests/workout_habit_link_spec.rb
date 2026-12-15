# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Linking workouts to habits", type: :request do
  let!(:current_user) { create_user! }

  before { sign_in_user!(current_user) }

  def create_exercise!(name = "Bench Press")
    Exercise.create!(user: current_user, name:, measure_kind: "weight_reps")
  end

  def create_habit!(title: "Train", schedule_days: [ 0, 1, 2, 3, 4, 5, 6 ], target_per_day: 1, user: current_user)
    Habit.create!(user:, title:, schedule_days:, target_per_day:)
  end

  def start_and_complete!(routine_id, occurred_on:)
    post "/workout_sessions", params: { routine_id:, occurred_on: occurred_on.iso8601 }, as: :json
    session = JSON.parse(response.body)
    post "/workout_sessions/#{session['id']}/complete", params: { update_routine: false }, as: :json
    JSON.parse(response.body)
  end

  it "increments linked habit once up to target_per_day, logs extra sessions, and reverses safely on cancel" do
    day = Date.current
    exercise = create_exercise!
    habit = create_habit!(schedule_days: [ day.wday ], target_per_day: 1)

    post "/routines", params: {
      routine: {
        name: "Push",
        habit_id: habit.id,
        exercises: [ { exercise_id: exercise.id, target_sets: 1, target_reps: 8 } ]
      }
    }, as: :json
    expect(response).to have_http_status(:created)
    routine = JSON.parse(response.body)
    expect(routine["habit_id"]).to eq(habit.id)

    first = start_and_complete!(routine["id"], occurred_on: day)
    expect(first["habit_incremented"]).to be(true)
    expect(HabitCheckIn.find_by!(habit:, occurred_on: day).count).to eq(1)

    extra = start_and_complete!(routine["id"], occurred_on: day)
    expect(extra["status"]).to eq("completed")
    expect(extra["habit_incremented"]).to be(false)
    expect(HabitCheckIn.find_by!(habit:, occurred_on: day).count).to eq(1)

    # Cancelling the extra session that did not increment keeps count at 1
    delete "/workout_sessions/#{extra['id']}", as: :json
    expect(response).to have_http_status(:ok)
    expect(HabitCheckIn.find_by!(habit:, occurred_on: day).count).to eq(1)

    # Cancelling the session that incremented safely reverses it back to 0
    delete "/workout_sessions/#{first['id']}", as: :json
    expect(response).to have_http_status(:ok)
    expect(JSON.parse(response.body)["habit_incremented"]).to be(false)
    expect(HabitCheckIn.find_by!(habit:, occurred_on: day).count).to eq(0)
  end

  it "respects habit schedule_days and target_per_day > 1, and rejects foreign habits" do
    day = Date.current
    other_wday = (day.wday + 1) % 7
    exercise = create_exercise!
    unscheduled = create_habit!(title: "Off-day habit", schedule_days: [ other_wday ], target_per_day: 1)
    twice_daily = create_habit!(title: "Double session", schedule_days: [ day.wday ], target_per_day: 2)
    other_user = create_user!(email: "other@example.com")
    foreign_habit = create_habit!(title: "Foreign", user: other_user)

    post "/routines", params: {
      routine: {
        name: "Bad link",
        habit_id: foreign_habit.id,
        exercises: [ { exercise_id: exercise.id, target_sets: 1, target_reps: 8 } ]
      }
    }, as: :json
    expect(response).to have_http_status(:unprocessable_content)

    post "/routines", params: {
      routine: {
        name: "Unscheduled",
        habit_id: unscheduled.id,
        exercises: [ { exercise_id: exercise.id, target_sets: 1, target_reps: 8 } ]
      }
    }, as: :json
    unscheduled_routine = JSON.parse(response.body)
    completed = start_and_complete!(unscheduled_routine["id"], occurred_on: day)
    expect(completed["habit_incremented"]).to be(false)
    expect(HabitCheckIn.find_by(habit: unscheduled, occurred_on: day)).to be_nil

    patch "/routines/#{unscheduled_routine['id']}", params: { routine: { habit_id: twice_daily.id } }, as: :json
    expect(response).to have_http_status(:ok)
    start_and_complete!(unscheduled_routine["id"], occurred_on: day)
    start_and_complete!(unscheduled_routine["id"], occurred_on: day)
    expect(HabitCheckIn.find_by!(habit: twice_daily, occurred_on: day).count).to eq(2)

    # Deleting a linked habit keeps the routine and clears habit_id
    delete "/habits/#{twice_daily.id}", as: :json
    expect(response).to have_http_status(:no_content)
    get "/routines/#{unscheduled_routine['id']}", as: :json
    expect(JSON.parse(response.body)["habit_id"]).to be_nil
  end
end
