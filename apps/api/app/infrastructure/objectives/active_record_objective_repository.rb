# frozen_string_literal: true

module Objectives
  class ActiveRecordObjectiveRepository
    def find_or_create(user_id)
      to_entity(ObjectiveProfile.find_or_create_by!(user_id:))
    end

    def find!(user_id)
      to_entity(ObjectiveProfile.find_by!(user_id:))
    end

    def save(user_id:, status:, answers:)
      row = ObjectiveProfile.find_or_create_by!(user_id:)
      row.update!(status:, answers: answers.as_json)
      to_entity(row)
    end

    private

    def to_entity(row)
      ObjectiveProfileEntity.new(status: row.status, answers: row.answers || {})
    end
  end
end
