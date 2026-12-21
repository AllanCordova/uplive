# frozen_string_literal: true

module Objectives
  class ActiveRecordUnitOfWork
    def call
      ActiveRecord::Base.transaction { yield }
    end
  end
end
