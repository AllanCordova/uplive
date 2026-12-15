class CreateUsers < ActiveRecord::Migration[8.1]
  def change
    create_table :users do |t|
      t.string :name, null: false
      t.string :email, null: false
      t.string :password_digest, null: false
      t.datetime :email_verified_at
      t.string :email_verification_digest
      t.datetime :email_verification_sent_at
      t.string :password_reset_digest
      t.datetime :password_reset_sent_at

      t.timestamps
    end

    add_index :users, :email, unique: true
  end
end
