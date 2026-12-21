# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Workouts", type: :request do
  let!(:current_user) { create_user! }

  before { sign_in_user!(current_user) }

  def create_exercise!(attrs = {})
    Exercise.create!({ user: current_user, name: "Bench Press", measure_kind: "weight_reps" }.merge(attrs))
  end

  it "creates exercises and routines for the signed-in user" do
    post "/exercises", params: { exercise: { name: "Squat", measure_kind: "weight_reps" } }, as: :json
    expect(response).to have_http_status(:created)
    created_exercise = JSON.parse(response.body)
    expect(created_exercise["custom"]).to be(true)
    exercise_id = created_exercise["id"]

    post "/routines", params: {
      routine: {
        name: "Push",
        schedule_days: [ 1, 3, 5 ],
        repeats: true,
        exercises: [ { exercise_id:, target_sets: 3, target_reps: 8, target_weight: 60 } ]
      }
    }, as: :json
    expect(response).to have_http_status(:created)
    body = JSON.parse(response.body)
    expect(body["name"]).to eq("Push")
    expect(body["cover_url"]).to be_nil
    expect(body["schedule_days"]).to eq([ 1, 3, 5 ])
    expect(body["repeats"]).to be(true)
    expect(body["exercises"].length).to eq(1)
    expect(body["exercises"].first["exercise_name"]).to eq("Squat")
  end

  it "seeds a starter exercise library when empty" do
    expect(Exercise.where(user: current_user).count).to eq(0)
    get "/exercises"
    expect(response).to have_http_status(:ok)
    body = JSON.parse(response.body)
    names = body.map { |row| row["name"] }
    expect(body.length).to be > 30
    expect(names).to include("Bench Press", "Squat", "Running", "Soccer", "Hip Thrust", "Bodyweight Squat")
    bench = body.find { |row| row["name"] == "Bench Press" }
    expect(bench["muscle_group"]).to eq("chest")
    expect(bench["activity_kind"]).to eq("strength")
    expect(bench["gif_url"]).to include("barbell-bench-press.gif")
    expect(bench["description"]).to be_present
    expect(bench["custom"]).to be(false)
    expect(bench["home"]).to be(false)
    home_squat = body.find { |row| row["name"] == "Bodyweight Squat" }
    expect(home_squat["home"]).to be(true)
    expect(home_squat["custom"]).to be(false)
    expect(home_squat["measure_kind"]).to eq("reps_only")
    hip_thrust = body.find { |row| row["name"] == "Hip Thrust" }
    expect(hip_thrust["custom"]).to be(false)
    expect(hip_thrust["home"]).to be(false)
    expect(body.count { |row| row["activity_kind"] == "cardio" }).to eq(10)
    expect(body.count { |row| row["activity_kind"] == "sport" }).to eq(10)
    running = body.find { |row| row["name"] == "Running" }
    expect(running["measure_kind"]).to eq("intensity_duration")
    expect(running["gif_url"]).to include("running.gif")
    expect(running["custom"]).to be(false)
    cycling = body.find { |row| row["name"] == "Cycling" }
    expect(cycling["gif_url"]).to include("stationary-bike.gif")
    soccer = body.find { |row| row["name"] == "Soccer" }
    expect(soccer["gif_url"]).to be_nil
    expect(soccer["custom"]).to be(false)
    strength_and_cardio = body.select { |row| %w[strength cardio].include?(row["activity_kind"]) }
    with_demo = strength_and_cardio.reject { |row| row["name"] == "Reverse Snow Angel" }
    expect(with_demo.all? { |row| row["gif_url"].to_s.include?("open-exercises-dataset") }).to be(true)
  end

  it "replaces an off-pattern demo gif on the next exercise list" do
    get "/exercises"
    cycling = Exercise.find_by!(user: current_user, name: "Cycling")
    cycling.update!(gif_url: "https://upload.wikimedia.org/wikipedia/commons/c/c0/Biker_Animation.gif")

    get "/exercises"
    listed = JSON.parse(response.body).find { |row| row["name"] == "Cycling" }
    expect(listed["gif_url"]).to include("stationary-bike.gif")
  end

  it "fills a missing demo gif for a known custom exercise name" do
    exercise = Exercise.create!(user: current_user, name: "Hammer Curl", measure_kind: "weight_reps")
    expect(exercise.gif_url).to be_nil

    get "/exercises"
    filled = JSON.parse(response.body).find { |row| row["name"] == "Hammer Curl" }
    expect(filled["gif_url"]).to include("dumbbell-hammer-curl.gif")
  end

  it "logs cardio with intensity and time and syncs the routine on finish" do
    get "/exercises"
    running = JSON.parse(response.body).find { |row| row["name"] == "Running" }
    post "/routines", params: {
      routine: {
        name: "Easy run",
        exercises: [ {
          exercise_id: running["id"], target_sets: 1,
          target_duration_seconds: 1800, target_intensity: 5
        } ]
      }
    }, as: :json
    routine_id = JSON.parse(response.body)["id"]

    post "/workout_sessions", params: { routine_id: }, as: :json
    session = JSON.parse(response.body)
    set_id = session["exercises"].first["sets"].first["id"]

    patch "/workout_sessions/#{session['id']}/sets/#{set_id}", params: {
      intensity: 6, duration_seconds: 1500
    }, as: :json
    expect(JSON.parse(response.body)["exercises"].first["sets"].first["completed"]).to be(true)

    post "/workout_sessions/#{session['id']}/complete", params: { update_routine: true }, as: :json
    expect(response).to have_http_status(:ok)
    get "/routines/#{routine_id}"
    item = JSON.parse(response.body)["exercises"].first
    expect(item["target_intensity"]).to eq(6)
    expect(item["target_duration_seconds"]).to eq(1500)
  end

  it "supports distance on cardio except Jump Rope and syncs distance on finish" do
    get "/exercises"
    exercises = JSON.parse(response.body)
    running = exercises.find { |row| row["name"] == "Running" }
    jump_rope = exercises.find { |row| row["name"] == "Jump Rope" }
    expect(running["supports_distance"]).to be(true)
    expect(jump_rope["supports_distance"]).to be(false)

    post "/routines", params: {
      routine: {
        name: "Distance run",
        exercises: [ {
          exercise_id: running["id"], target_sets: 1,
          target_duration_seconds: 1800, target_intensity: 4
        } ]
      }
    }, as: :json
    routine_id = JSON.parse(response.body)["id"]

    post "/workout_sessions", params: { routine_id: }, as: :json
    session = JSON.parse(response.body)
    expect(session["exercises"].first["supports_distance"]).to be(true)
    set_id = session["exercises"].first["sets"].first["id"]

    patch "/workout_sessions/#{session['id']}/sets/#{set_id}", params: {
      intensity: 8, distance_km: 5.5
    }, as: :json
    saved_set = JSON.parse(response.body)["exercises"].first["sets"].first
    expect(saved_set["completed"]).to be(true)
    expect(saved_set["distance_km"]).to eq(5.5)

    post "/workout_sessions/#{session['id']}/complete", params: { update_routine: true }, as: :json
    expect(response).to have_http_status(:ok)
    get "/routines/#{routine_id}"
    item = JSON.parse(response.body)["exercises"].first
    expect(item["target_intensity"]).to eq(8)
    expect(item["target_distance_km"]).to eq(5.5)
    expect(item["target_duration_seconds"]).to be_nil
  end

  it "shows an exercise for the owner" do
    get "/exercises"
    exercise_id = JSON.parse(response.body).first["id"]
    get "/exercises/#{exercise_id}"
    expect(response).to have_http_status(:ok)
    expect(JSON.parse(response.body)["id"]).to eq(exercise_id)
  end

  it "starts a session from a routine, updates sets, and completes" do
    exercise = create_exercise!
    routine = Routine.create!(user: current_user, name: "Full body")
    RoutineExercise.create!(
      routine:, exercise:, position: 0, target_sets: 2, target_reps: 10, target_weight: 40
    )

    post "/workout_sessions", params: { routine_id: routine.id }, as: :json
    expect(response).to have_http_status(:created)
    session = JSON.parse(response.body)
    expect(session["status"]).to eq("in_progress")
    expect(session["exercises"].first["sets"].length).to eq(2)
    set_id = session["exercises"].first["sets"].first["id"]

    patch "/workout_sessions/#{session['id']}/sets/#{set_id}", params: {
      weight: 42.5, reps: 10
    }, as: :json
    expect(response).to have_http_status(:ok)
    expect(JSON.parse(response.body)["exercises"].first["sets"].first["completed"]).to be(true)

    post "/workout_sessions/#{session['id']}/complete", params: { update_routine: true }, as: :json
    expect(response).to have_http_status(:ok)
    expect(JSON.parse(response.body)["status"]).to eq("completed")
    expect(routine.routine_exercises.first.reload.target_weight.to_f).to eq(42.5)

    post "/workout_sessions", params: { routine_id: routine.id }, as: :json
    next_session = JSON.parse(response.body)
    previous = next_session["exercises"].first["previous"]
    expect(previous["weight"]).to eq(42.5)
    expect(previous["reps"]).to eq(10)
    expect(previous["suggested_weight"]).to eq(45.0)
  end

  it "uploads a routine cover image" do
    routine = Routine.create!(user: current_user, name: "Push")
    file = fixture_file_upload("cover.png", "image/png")

    post "/routines/#{routine.id}/cover", params: { cover: file }
    expect(response).to have_http_status(:ok)
    cover_url = JSON.parse(response.body)["cover_url"]
    expect(cover_url).to match(%r{/routine_covers/[a-f0-9]{32}\.png\z})

    get URI(cover_url).path
    expect(response).to have_http_status(:ok)
    expect(response.media_type).to eq("image/png")
  end

  it "rejects a cover that is not an image" do
    routine = Routine.create!(user: current_user, name: "Push")
    file = fixture_file_upload("cover.png", "text/plain")

    post "/routines/#{routine.id}/cover", params: { cover: file }
    expect(response).to have_http_status(:unprocessable_content)
  end

  it "does not expose another user's routines" do
    other = create_user!(email: "other@example.com")
    foreign = Routine.create!(user: other, name: "Secret")

    get "/routines/#{foreign.id}"
    expect(response).to have_http_status(:not_found)
  end

  it "rejects editing or deleting a built-in starter exercise" do
    get "/exercises"
    running = JSON.parse(response.body).find { |row| row["name"] == "Running" }

    patch "/exercises/#{running['id']}", params: {
      exercise: { description: "Easy conversational pace." }
    }, as: :json
    expect(response).to have_http_status(:unprocessable_content)
    expect(JSON.parse(response.body)["errors"]).to include("Built-in exercises cannot be edited")

    delete "/exercises/#{running['id']}"
    expect(response).to have_http_status(:unprocessable_content)
    expect(JSON.parse(response.body)["errors"]).to include("Built-in exercises cannot be deleted")
  end

  it "allows editing a custom exercise and keeps edits on the next list" do
    post "/exercises", params: {
      exercise: { name: "Tempo Run", activity_kind: "cardio", muscle_group: "other" }
    }, as: :json
    expect(response).to have_http_status(:created)
    created = JSON.parse(response.body)
    expect(created["custom"]).to be(true)

    patch "/exercises/#{created['id']}", params: {
      exercise: {
        name: "Threshold Run",
        description: "Steady hard pace.",
        muscle_group: "legs",
        supports_distance: false,
        gif_url: "https://example.com/run.gif"
      }
    }, as: :json
    expect(response).to have_http_status(:ok)
    updated = JSON.parse(response.body)
    expect(updated["name"]).to eq("Threshold Run")
    expect(updated["custom"]).to be(true)
    expect(updated["supports_distance"]).to be(false)

    get "/exercises"
    listed = JSON.parse(response.body).find { |row| row["id"] == created["id"] }
    expect(listed["description"]).to eq("Steady hard pace.")
    expect(listed["muscle_group"]).to eq("legs")
    expect(listed["gif_url"]).to eq("https://example.com/run.gif")
    expect(listed["custom"]).to be(true)
  end

  it "deletes an exercise that remains only in session history" do
    exercise = create_exercise!
    routine = Routine.create!(user: current_user, name: "Full body")
    RoutineExercise.create!(routine:, exercise:, position: 0, target_sets: 1, target_reps: 8)
    post "/workout_sessions", params: { routine_id: routine.id }, as: :json
    session_id = JSON.parse(response.body)["id"]
    delete "/routines/#{routine.id}"
    expect(response).to have_http_status(:no_content)

    delete "/exercises/#{exercise.id}"
    expect(response).to have_http_status(:no_content)
    get "/workout_sessions/#{session_id}"
    expect(JSON.parse(response.body)["exercises"].first["exercise_name"]).to eq("Bench Press")
    expect(JSON.parse(response.body)["exercises"].first["exercise_id"]).to be_nil
  end

  it "deletes the account after a routine and a session exist" do
    exercise = create_exercise!
    routine = Routine.create!(user: current_user, name: "Full body")
    RoutineExercise.create!(routine:, exercise:, position: 0, target_sets: 1, target_reps: 8)
    post "/workout_sessions", params: { routine_id: routine.id }, as: :json
    expect(response).to have_http_status(:created)
    WorkoutRestDay.create!(user: current_user, occurred_on: Date.current)

    delete "/account", as: :json
    expect(response).to have_http_status(:no_content)
    expect(User.exists?(current_user.id)).to be(false)
  end
end
