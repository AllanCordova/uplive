# frozen_string_literal: true

require "json"
require "net/http"
require "uri"

module Nutrition
  class OpenFoodFactsClient
    include FoodSearchPort

    SEARCH_URL = "https://search.openfoodfacts.org/search"
    DEFAULT_BROWSE_QUERY = "arroz OR frango OR ovo OR aveia OR iogurte OR whey OR banana OR feijao OR leite OR pao"
    TIMEOUT_SECONDS = 10
    RESULT_LIMIT = 24
    KJ_PER_KCAL = 4.184
    LUCENE_SPECIAL_CHARS = %r{[+\-&|!(){}\[\]^"~*?:\\/]}

    def search(query:, page: 1, page_size: RESULT_LIMIT)
      term = sanitize_query(query)
      uri = URI(SEARCH_URL)
      uri.query = URI.encode_www_form(
        q: term.empty? ? DEFAULT_BROWSE_QUERY : term,
        langs: "pt",
        page: [ page.to_i, 1 ].max,
        page_size: [ [ page_size.to_i, 1 ].max, 50 ].min,
        fields: "code,product_name,brands,nutriments,image_front_small_url,image_url"
      )

      response = fetch(uri)
      return [] unless response.is_a?(Net::HTTPSuccess)

      hits = JSON.parse(response.body).fetch("hits", [])
      items = hits.filter_map { |product| build_entity(product) }
      items.sort_by { |item| item.image_url ? 0 : 1 }
    rescue JSON::ParserError, SocketError, Timeout::Error, Errno::ECONNREFUSED, Net::OpenTimeout, Net::ReadTimeout
      raise ValidationError, [ "External food search is temporarily unavailable" ]
    end

    private

    def sanitize_query(query)
      query.to_s.gsub(LUCENE_SPECIAL_CHARS, " ").squish
    end

    def fetch(uri)
      Net::HTTP.start(
        uri.host, uri.port,
        use_ssl: true,
        open_timeout: TIMEOUT_SECONDS,
        read_timeout: TIMEOUT_SECONDS
      ) do |http|
        request = Net::HTTP::Get.new(uri)
        request["User-Agent"] = "upLive/1.0 (https://github.com/AllanCordova/uplive)"
        http.request(request)
      end
    end

    def build_entity(product)
      name = product["product_name"].to_s.strip
      return nil if name.empty?

      nutriments = product["nutriments"] || {}
      calories = extract_calories(nutriments)
      return nil if calories.nil?

      ExternalFoodEntity.new(
        external_id: product["code"].to_s.presence || name.downcase.gsub(/\s+/, "-"),
        name: name.slice(0, 140),
        brand: extract_brand(product["brands"]),
        image_url: extract_image(product),
        serving_size: 100.0,
        serving_unit: "g",
        calories: calories.round(1),
        protein_g: nutriments["proteins_100g"].to_f.round(1),
        carbs_g: nutriments["carbohydrates_100g"].to_f.round(1),
        fat_g: nutriments["fat_100g"].to_f.round(1)
      )
    end

    def extract_calories(nutriments)
      return nutriments["energy-kcal_100g"].to_f if nutriments["energy-kcal_100g"].present?
      return nutriments["energy-kj_100g"].to_f / KJ_PER_KCAL if nutriments["energy-kj_100g"].present?

      nil
    end

    def extract_brand(raw_brands)
      first = raw_brands.is_a?(Array) ? raw_brands.first.to_s : raw_brands.to_s.split(",").first.to_s
      cleaned = first.sub(/\A[a-z]{2}:/, "").strip
      cleaned.presence&.slice(0, 100)
    end

    def extract_image(product)
      url = product["image_front_small_url"].presence || product["image_url"].presence
      url if url&.start_with?("https://", "http://")
    end
  end
end
