# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Objectives", type: :request do
  let!(:current_user) { create_user! }

  before { sign_in_user!(current_user) }

  def ready_answers
    {
      habits: [
        { offer_id: "water", schedule_days: [ 0, 1, 2, 3, 4, 5, 6 ], target_per_day: 6 },
        { offer_id: "study", minutes: 25, note: "Quiet hour" },
        { offer_id: "workout", schedule_days: [ 1, 3, 5 ] }
      ],
      workouts: {
        goal: "strength", experience: "intermediate", place: "gym",
        schedule_days: [ 1, 3, 5 ], session_minutes: 45, focus: [ "back" ], avoid: [ "knees" ]
      },
      body: { sex: "female", age_years: 32, height_cm: 168, weight_kg: 62 },
      nutrition: {
        direction: "lose", pattern: "vegetarian", avoid: [ "lactose" ], activity: "moderate", meals: 4
      }
    }
  end

  it "opens a pending profile for a new account" do
    get "/objectives"

    expect(response).to have_http_status(:ok)
    expect(JSON.parse(response.body)["status"]).to eq("pending")
  end

  it "dismisses without creating habits" do
    patch "/objectives", params: { status: "dismissed", answers: { step: "habits" } }, as: :json

    expect(response).to have_http_status(:ok)
    expect(JSON.parse(response.body)["status"]).to eq("dismissed")
    expect(Habit.where(user: current_user)).to be_empty
  end

  it "applies habits, routines, and nutrition once" do
    post "/objectives/apply", params: { answers: ready_answers }, as: :json

    expect(response).to have_http_status(:ok)
    body = JSON.parse(response.body)
    expect(body["status"]).to eq("completed")
    expect(body["created"]["habits"]).to include("Drink water, keep healthy", "It's time to study.", "Work out")
    expect(body["created"]["routines"]).to eq([ "Push", "Pull", "Legs" ])
    expect(body["created"]["saved_meals"]).to eq([ "Breakfast", "Lunch", "Dinner", "Snack" ])

    study = Habit.find_by!(user: current_user, title: "It's time to study.")
    expect(study.description).to eq("About 25 minutes a day. Quiet hour")
    expect(Habit.find_by!(user: current_user, title: "Drink water, keep healthy").target_per_day).to eq(6)
    expect(Routine.where(user: current_user).pluck(:habit_id).uniq).to eq([ Habit.find_by!(title: "Work out").id ])

    exercise_names = Exercise.joins(routine_exercises: :routine)
      .where(routines: { user_id: current_user.id }).distinct.pluck("exercises.name")
    expect(exercise_names).not_to include("Squat", "Walking Lunge", "Leg Press")
    bench = RoutineExercise.joins(:exercise, :routine)
      .find_by!(routines: { user_id: current_user.id }, exercises: { name: "Bench Press" })
    expect(bench.target_sets).to eq(5)
    expect(bench.target_reps).to eq(5)

    expect(PerformanceSetting.find_by!(user: current_user).sex).to eq("female")
    expect(BodyWeightLog.find_by!(user: current_user).weight_kg.to_f).to eq(62.0)
    expect(NutritionGoal.find_by!(user: current_user).goal_direction).to eq("lose")
    meal_names = SavedMealItem.joins(:saved_meal).where(saved_meals: { user_id: current_user.id }).pluck("saved_meal_items.name")
    expect(meal_names).to include("Lentilha, cozida")
    expect(meal_names).not_to include("Frango, peito, grelhado", "Leite integral")

    post "/objectives/apply", params: { answers: ready_answers }, as: :json
    expect(response).to have_http_status(:conflict)
    expect(Habit.where(user: current_user, title: "Work out").count).to eq(1)
  end

  it "skips a habit title the person already has and can finish with every chapter skipped" do
    Habit.create!(user: current_user, title: "Work out", schedule_days: [ 1 ], category: "fitness", color: "red")

    post "/objectives/apply", params: { answers: ready_answers }, as: :json
    expect(Habit.where(user: current_user, title: "Work out").count).to eq(1)

    other = create_user!(email: "skip@example.com")
    sign_in_user!(other)
    post "/objectives/apply", params: {
      answers: { habits_skipped: true, workouts_skipped: true, nutrition_skipped: true }
    }, as: :json

    expect(response).to have_http_status(:ok)
    expect(Habit.where(user: other)).to be_empty
    expect(Routine.where(user: other)).to be_empty
    expect(NutritionGoal.where(user: other)).to be_empty
  end

  it "rejects an unfinished nutrition chapter" do
    post "/objectives/apply", params: { answers: { habits_skipped: true, workouts_skipped: true } }, as: :json

    expect(response).to have_http_status(:unprocessable_content)
    expect(ObjectiveProfile.find_by!(user: current_user).status).to eq("pending")
  end
end
