class CreateAccessLinks < ActiveRecord::Migration[8.1]
  def change
    create_table :access_links do |t|
      t.references :user, null: false, foreign_key: true, index: { unique: true }
      t.string :token_digest, null: false
      t.timestamps
    end

    add_index :access_links, :token_digest, unique: true
  end
end
