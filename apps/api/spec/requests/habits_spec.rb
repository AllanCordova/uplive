# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Habits", type: :request do
  let!(:current_user) { create_user! }

  before { sign_in_user!(current_user) }

  def create_habit!(attrs = {})
    Habit.create!(
      {
        user: current_user,
        title: "Read",
        schedule_days: [ 1, 2, 3, 4, 5 ],
        color: "green",
        target_per_day: 1
      }.merge(attrs)
    )
  end

  it "lists only the current user's active habits with streaks" do
    mine = create_habit!
    other = create_user!(email: "other@example.com")
    Habit.create!(user: other, title: "Hidden", schedule_days: [ 1 ])

    get "/habits"
    expect(response).to have_http_status(:ok)
    body = JSON.parse(response.body)
    expect(body.map { |habit| habit["id"] }).to eq([ mine.id ])
    expect(body.first["current_streak"]).to eq(0)
    expect(body.first["schedule_days"]).to eq([ 1, 2, 3, 4, 5 ])
  end

  it "creates a habit" do
    post "/habits", params: {
      habit: { title: "Meditate", schedule_days: [ 0, 6 ], color: "blue", target_per_day: 1 }
    }, as: :json

    expect(response).to have_http_status(:created)
    body = JSON.parse(response.body)
    expect(body["title"]).to eq("Meditate")
    expect(body["schedule_days"]).to eq([ 0, 6 ])
    expect(body["category"]).to eq("general")
    expect(Habit.find(body["id"]).user_id).to eq(current_user.id)
  end

  it "stores a habit category" do
    post "/habits", params: {
      habit: { title: "Floss", schedule_days: [ 0, 1, 2, 3, 4, 5, 6 ], category: "health" }
    }, as: :json

    expect(response).to have_http_status(:created)
    expect(JSON.parse(response.body)["category"]).to eq("health")
  end

  it "rejects an unknown habit category" do
    post "/habits", params: {
      habit: { title: "Floss", schedule_days: [ 1 ], category: "finance" }
    }, as: :json

    expect(response).to have_http_status(:unprocessable_content)
  end

  it "rejects empty schedule_days" do
    post "/habits", params: { habit: { title: "X", schedule_days: [] } }, as: :json
    expect(response).to have_http_status(:unprocessable_content)
  end

  it "counts a check-in on the client's local today" do
    local_today = Date.current - 1
    habit = create_habit!(schedule_days: [ local_today.wday ])

    put "/habits/#{habit.id}/check_ins/#{local_today.iso8601}",
        params: { count: 1, today: local_today.iso8601 },
        as: :json
    expect(response).to have_http_status(:ok)

    get "/habits", params: { today: local_today.iso8601 }
    body = JSON.parse(response.body).find { |row| row["id"] == habit.id }
    expect(body["today_count"]).to eq(1)
    expect(body["current_streak"]).to eq(1)
  end

  it "sets a check-in for today and updates streak" do
    habit = create_habit!(schedule_days: [ Date.current.wday ])
    today = Date.current.iso8601

    put "/habits/#{habit.id}/check_ins/#{today}", params: { count: 1 }, as: :json
    expect(response).to have_http_status(:ok)
    expect(JSON.parse(response.body)["completed"]).to be(true)

    get "/habits/#{habit.id}"
    expect(JSON.parse(response.body)["current_streak"]).to eq(1)
    expect(JSON.parse(response.body)["today_count"]).to eq(1)
  end

  it "does not expose another user's habit" do
    other = create_user!(email: "owner@example.com")
    foreign = Habit.create!(user: other, title: "Private", schedule_days: [ 1 ])

    get "/habits/#{foreign.id}"
    expect(response).to have_http_status(:not_found)
  end

  it "archives and lists archived habits" do
    habit = create_habit!
    patch "/habits/#{habit.id}", params: { habit: { archived: true } }, as: :json
    expect(response).to have_http_status(:ok)

    get "/habits"
    expect(JSON.parse(response.body)).to eq([])

    get "/habits", params: { archived: true }
    expect(JSON.parse(response.body).map { |row| row["id"] }).to eq([ habit.id ])
  end

  it "lists check-ins in a date range" do
    habit = create_habit!
    day = Date.current
    HabitCheckIn.create!(habit:, occurred_on: day, count: 1)

    get "/habits/#{habit.id}/check_ins", params: {
      from: (day - 1).iso8601,
      to: day.iso8601
    }
    expect(response).to have_http_status(:ok)
    body = JSON.parse(response.body)
    expect(body.length).to eq(1)
    expect(body.first["occurred_on"]).to eq(day.iso8601)
  end

  it "returns habit stats for a month" do
    habit = create_habit!(schedule_days: [ Date.current.wday ])
    put "/habits/#{habit.id}/check_ins/#{Date.current.iso8601}", params: { count: 1 }, as: :json

    get "/habits/#{habit.id}/stats", params: { month: Date.current.strftime("%Y-%m") }
    expect(response).to have_http_status(:ok)
    body = JSON.parse(response.body)
    expect(body["habit_id"]).to eq(habit.id)
    expect(body["month"]).to eq(Date.current.strftime("%Y-%m"))
    expect(body["days"]).to be_an(Array)
    expect(body["current_streak"]).to eq(1)
    expect(body).to include("completion_rate_7d", "completion_rate_30d", "best_streak")
  end

  it "returns today overview across habits" do
    create_habit!(title: "Due", schedule_days: [ Date.current.wday ])
    create_habit!(title: "Other day", schedule_days: [ (Date.current.wday + 1) % 7 ])

    get "/habits/overview"
    expect(response).to have_http_status(:ok)
    body = JSON.parse(response.body)
    expect(body["due_today"]).to eq(1)
    expect(body["habits"].map { |row| row["title"] }).to eq([ "Due" ])
  end
end
