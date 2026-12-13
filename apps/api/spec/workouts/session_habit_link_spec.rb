# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Workout session habit link use cases" do
  let(:day) { Date.new(2026, 12, 12) }

  def build_session(status:, linked_habit_id: 9, habit_incremented: false)
    Workouts::SessionEntity.new(
      id: 1, routine_id: 2, linked_habit_id:, habit_incremented:,
      name: "Push", status:, occurred_on: day,
      started_at: Time.current, completed_at: Time.current,
      exercises: [], created_at: Time.current, updated_at: Time.current
    )
  end

  it "increments the linked habit once when completing a session" do
    completed = build_session(status: "completed", habit_incremented: false)
    marked = build_session(status: "completed", habit_incremented: true)
    repository = instance_double(Workouts::ActiveRecordWorkoutRepository)
    habit_port = instance_double(Workouts::ActiveRecordHabitCheckInAdapter)

    allow(repository).to receive(:complete_session).with(1, user_id: 7, update_routine: true).and_return(completed)
    allow(habit_port).to receive(:increment_for_workout)
      .with(habit_id: 9, user_id: 7, occurred_on: day).and_return(true)
    allow(repository).to receive(:mark_habit_incremented)
      .with(1, user_id: 7, incremented: true).and_return(marked)

    result = Workouts::CompleteSession.new(repository:, habit_port:).call(1, user_id: 7, update_routine: true)

    expect(result.habit_incremented).to be(true)
    expect(habit_port).to have_received(:increment_for_workout).once
  end

  it "reverses the linked habit increment when cancelling a session that incremented it" do
    cancelled = build_session(status: "cancelled", habit_incremented: true)
    cleared = build_session(status: "cancelled", habit_incremented: false)
    repository = instance_double(Workouts::ActiveRecordWorkoutRepository)
    habit_port = instance_double(Workouts::ActiveRecordHabitCheckInAdapter)

    allow(repository).to receive(:cancel_session).with(1, user_id: 7).and_return(cancelled)
    allow(habit_port).to receive(:decrement_for_workout)
      .with(habit_id: 9, user_id: 7, occurred_on: day).and_return(true)
    allow(repository).to receive(:mark_habit_incremented)
      .with(1, user_id: 7, incremented: false).and_return(cleared)

    result = Workouts::CancelSession.new(repository:, habit_port:).call(1, user_id: 7)

    expect(result.habit_incremented).to be(false)
    expect(habit_port).to have_received(:decrement_for_workout).once
  end

  it "does not decrement when cancelling a session that never incremented a habit" do
    cancelled = build_session(status: "cancelled", habit_incremented: false)
    repository = instance_double(Workouts::ActiveRecordWorkoutRepository)
    habit_port = instance_double(Workouts::ActiveRecordHabitCheckInAdapter)

    allow(repository).to receive(:cancel_session).with(1, user_id: 7).and_return(cancelled)
    allow(habit_port).to receive(:decrement_for_workout)

    result = Workouts::CancelSession.new(repository:, habit_port:).call(1, user_id: 7)

    expect(result.habit_incremented).to be(false)
    expect(habit_port).not_to have_received(:decrement_for_workout)
  end
end
