# frozen_string_literal: true

module Workouts
  class RoutineCoverStore
    TYPES = {
      "image/png" => ".png",
      "image/jpeg" => ".jpg",
      "image/webp" => ".webp"
    }.freeze
    MAX_BYTES = 2.megabytes
    FILENAME = /\A[a-f0-9]{32}\.(png|jpg|webp)\z/

    def store!(upload)
      extension = TYPES[upload.content_type]
      raise ValidationError, [ "Cover must be a PNG, JPEG, or WebP image" ] unless extension
      raise ValidationError, [ "Cover must be 2 MB or smaller" ] if upload.size > MAX_BYTES

      filename = "#{SecureRandom.hex(16)}#{extension}"
      directory = Rails.root.join("storage/routine_covers")
      FileUtils.mkdir_p(directory)
      File.binwrite(directory.join(filename), upload.read)
      filename
    end

    def path_for(filename)
      return unless filename.to_s.match?(FILENAME)

      path = Rails.root.join("storage/routine_covers", filename)
      path if path.file?
    end
  end
end
