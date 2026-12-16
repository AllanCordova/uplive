# frozen_string_literal: true

module Nutrition
  # Everyday foods as eaten, per serving. Cooked rows follow TACO 4th edition per 100 g.
  # Purê is homemade: 80% cooked potato, 15% whole milk, 5% butter.
  # Macarrão cozido is the TACO dry row divided by a 2.3 cook ratio.
  module StapleFoods
    ROWS = [
      [ "arroz-branco-cozido", "Arroz branco, cozido", 128, 2.5, 28.1, 0.2, "g", 100 ],
      [ "arroz-integral-cozido", "Arroz integral, cozido", 124, 2.6, 25.8, 1.0, "g", 100 ],
      [ "arroz-branco-cru", "Arroz branco, cru", 358, 7.2, 78.8, 0.3, "g", 100 ],
      [ "feijao-carioca-cozido", "Feijão carioca, cozido", 76, 4.8, 13.6, 0.5, "g", 100 ],
      [ "feijao-preto-cozido", "Feijão preto, cozido", 77, 4.5, 14.0, 0.5, "g", 100 ],
      [ "batata-inglesa-cozida", "Batata inglesa, cozida", 52, 1.2, 11.9, 0.1, "g", 100 ],
      [ "pure-de-batata", "Purê de batata", 87, 1.5, 10.2, 4.6, "g", 100 ],
      [ "batata-doce-cozida", "Batata doce, cozida", 77, 0.6, 18.4, 0.1, "g", 100 ],
      [ "mandioca-cozida", "Mandioca, cozida", 125, 0.6, 30.1, 0.3, "g", 100 ],
      [ "macarrao-cozido", "Macarrão, cozido", 161, 4.3, 33.9, 0.6, "g", 100 ],
      [ "lentilha-cozida", "Lentilha, cozida", 93, 6.3, 16.3, 0.5, "g", 100 ],
      [ "file-bovino-grelhado", "Filé bovino, grelhado", 219, 35.9, 0.0, 7.3, "g", 100 ],
      [ "frango-peito-grelhado", "Frango, peito, grelhado", 159, 32.0, 0.0, 2.5, "g", 100 ],
      [ "ovo-cozido", "Ovo, cozido", 146, 13.3, 0.6, 9.5, "g", 100 ],
      [ "ovo-unidade", "Ovo, unidade", 73, 6.7, 0.3, 4.8, "unit", 1 ],
      [ "pao-frances", "Pão francês", 300, 8.0, 58.6, 3.1, "g", 100 ],
      [ "cafe-sem-acucar", "Café, sem açúcar", 2, 0.1, 0.0, 0.0, "ml", 100 ],
      [ "leite-integral", "Leite integral", 61, 3.1, 4.8, 3.3, "ml", 100 ],
      [ "banana-prata", "Banana prata", 98, 1.3, 26.0, 0.1, "g", 100 ],
      [ "aveia-em-flocos", "Aveia em flocos", 394, 13.9, 66.6, 8.5, "g", 100 ],
      [ "azeite", "Azeite de oliva", 884, 0.0, 0.0, 100.0, "g", 100 ],
      [ "manteiga", "Manteiga", 726, 0.4, 0.0, 82.4, "g", 100 ],
      [ "acucar", "Açúcar", 387, 0.0, 99.6, 0.0, "g", 100 ]
    ].freeze

    def self.all
      ROWS.map do |slug, name, calories, protein_g, carbs_g, fat_g, unit, serving|
        ExternalFoodEntity.new(
          external_id: "staple:#{slug}",
          name: name,
          brand: nil,
          image_url: nil,
          serving_size: serving,
          serving_unit: unit,
          calories: calories,
          protein_g: protein_g,
          carbs_g: carbs_g,
          fat_g: fat_g
        )
      end
    end
  end
end
