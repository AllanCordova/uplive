# frozen_string_literal: true

class AddCoverUrlToRoutines < ActiveRecord::Migration[8.1]
  def change
    add_column :routines, :cover_url, :string
  end
end
