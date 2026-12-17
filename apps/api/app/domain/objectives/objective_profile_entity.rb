# frozen_string_literal: true

module Objectives
  ObjectiveProfileEntity = Data.define(:status, :answers) do
    def as_json(*)
      { status:, answers: }
    end
  end

  ApplyResult = Data.define(:status, :answers, :created) do
    def as_json(*)
      { status:, answers:, created: }
    end
  end
end
