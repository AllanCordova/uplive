# frozen_string_literal: true

module Nutrition
  # Everyday foods as eaten. Rows follow TACO 4th edition per 100 g, rounded.
  # Purê is homemade: 80% cooked potato, 15% whole milk, 5% butter.
  # Macarrão cozido is the TACO dry row divided by a 2.3 cook ratio.
  module StapleFoods
    GROUPS = %w[carb protein fat salad fruit dairy].freeze

    Staple = Data.define(
      :external_id, :name, :brand, :image_url, :serving_size, :serving_unit,
      :calories, :protein_g, :carbs_g, :fat_g, :food_group
    )

    ROWS = [
      [ "arroz-branco-cozido", "Arroz branco, cozido", 128, 2.5, 28.1, 0.2, "g", 100, "carb" ],
      [ "arroz-integral-cozido", "Arroz integral, cozido", 124, 2.6, 25.8, 1.0, "g", 100, "carb" ],
      [ "arroz-branco-cru", "Arroz branco, cru", 358, 7.2, 78.8, 0.3, "g", 100, "carb" ],
      [ "feijao-carioca-cozido", "Feijão carioca, cozido", 76, 4.8, 13.6, 0.5, "g", 100, "carb" ],
      [ "feijao-preto-cozido", "Feijão preto, cozido", 77, 4.5, 14.0, 0.5, "g", 100, "carb" ],
      [ "batata-inglesa-cozida", "Batata inglesa, cozida", 52, 1.2, 11.9, 0.1, "g", 100, "carb" ],
      [ "pure-de-batata", "Purê de batata", 87, 1.5, 10.2, 4.6, "g", 100, "carb" ],
      [ "batata-doce-cozida", "Batata doce, cozida", 77, 0.6, 18.4, 0.1, "g", 100, "carb" ],
      [ "mandioca-cozida", "Mandioca, cozida", 125, 0.6, 30.1, 0.3, "g", 100, "carb" ],
      [ "macarrao-cozido", "Macarrão, cozido", 161, 4.3, 33.9, 0.6, "g", 100, "carb" ],
      [ "lentilha-cozida", "Lentilha, cozida", 93, 6.3, 16.3, 0.5, "g", 100, "carb" ],
      [ "pao-frances", "Pão francês", 300, 8.0, 58.6, 3.1, "g", 100, "carb" ],
      [ "aveia-em-flocos", "Aveia em flocos", 394, 13.9, 66.6, 8.5, "g", 100, "carb" ],
      [ "acucar", "Açúcar", 387, 0.0, 99.6, 0.0, "g", 100, "carb" ],
      [ "file-bovino-grelhado", "Filé bovino, grelhado", 219, 35.9, 0.0, 7.3, "g", 100, "protein" ],
      [ "frango-peito-grelhado", "Frango, peito, grelhado", 159, 32.0, 0.0, 2.5, "g", 100, "protein" ],
      [ "ovo-cozido", "Ovo, cozido", 146, 13.3, 0.6, 9.5, "g", 100, "protein" ],
      [ "ovo-unidade", "Ovo, unidade", 73, 6.7, 0.3, 4.8, "unit", 1, "protein" ],
      [ "azeite", "Azeite de oliva", 884, 0.0, 0.0, 100.0, "g", 100, "fat" ],
      [ "manteiga", "Manteiga", 726, 0.4, 0.0, 82.4, "g", 100, "fat" ],
      [ "cafe-sem-acucar", "Café, sem açúcar", 2, 0.1, 0.0, 0.0, "ml", 100, nil ],
      [ "alface-crespa", "Alface crespa, crua", 11, 1.3, 1.7, 0.2, "g", 100, "salad" ],
      [ "tomate-salada", "Tomate, salada", 21, 0.8, 5.1, 0.0, "g", 100, "salad" ],
      [ "pepino", "Pepino, cru", 10, 0.9, 2.0, 0.0, "g", 100, "salad" ],
      [ "cenoura-crua", "Cenoura, crua", 34, 1.3, 7.7, 0.2, "g", 100, "salad" ],
      [ "rucula", "Rúcula, crua", 13, 1.8, 2.2, 0.1, "g", 100, "salad" ],
      [ "repolho-branco", "Repolho branco, cru", 17, 0.9, 3.9, 0.1, "g", 100, "salad" ],
      [ "agriao", "Agrião, cru", 17, 2.7, 2.3, 0.2, "g", 100, "salad" ],
      [ "couve-manteiga", "Couve manteiga, crua", 27, 2.9, 4.3, 0.5, "g", 100, "salad" ],
      # One piece, scaled from TACO per 100 g. Slices stand in for a whole papaya, pineapple, or melon.
      [ "banana-prata", "Banana prata, unidade", 78, 1.0, 20.8, 0.1, "unit", 1, "fruit" ],
      [ "maca-fuji", "Maçã fuji, unidade", 73, 0.4, 19.8, 0.0, "unit", 1, "fruit" ],
      [ "laranja-pera", "Laranja pera, unidade", 52, 1.4, 12.5, 0.1, "unit", 1, "fruit" ],
      [ "mamao-formosa", "Mamão formosa, fatia", 68, 1.2, 17.4, 0.2, "unit", 1, "fruit" ],
      [ "morango", "Morango, unidade", 4, 0.1, 0.8, 0.0, "unit", 1, "fruit" ],
      [ "abacate", "Abacate, unidade", 144, 1.8, 9.0, 12.6, "unit", 1, "fruit" ],
      [ "manga-tommy", "Manga tommy, unidade", 102, 1.8, 25.6, 0.4, "unit", 1, "fruit" ],
      [ "abacaxi", "Abacaxi, fatia", 38, 0.7, 9.8, 0.1, "unit", 1, "fruit" ],
      [ "melao", "Melão, fatia", 44, 1.1, 11.3, 0.0, "unit", 1, "fruit" ],
      [ "uva-italia", "Uva itália, unidade", 4, 0.1, 1.1, 0.0, "unit", 1, "fruit" ],
      [ "leite-integral", "Leite integral", 61, 3.1, 4.8, 3.3, "ml", 100, "dairy" ],
      [ "iogurte-natural", "Iogurte natural", 51, 4.1, 1.9, 3.0, "g", 100, "dairy" ],
      [ "iogurte-natural-desnatado", "Iogurte natural, desnatado", 41, 3.8, 5.8, 0.3, "g", 100, "dairy" ],
      [ "queijo-minas", "Queijo minas frescal", 264, 17.4, 3.2, 20.2, "g", 100, "dairy" ],
      [ "queijo-mussarela", "Queijo muçarela", 330, 22.6, 3.0, 25.2, "g", 100, "dairy" ],
      [ "queijo-prato", "Queijo prato", 360, 22.7, 1.9, 29.1, "g", 100, "dairy" ],
      [ "requeijao", "Requeijão cremoso", 257, 9.6, 2.4, 23.4, "g", 100, "dairy" ],
      [ "ricota", "Ricota", 140, 12.6, 3.8, 8.1, "g", 100, "dairy" ]
    ].freeze

    def self.all
      ROWS.map do |slug, name, calories, protein_g, carbs_g, fat_g, unit, serving, group|
        Staple.new(
          external_id: "staple:#{slug}",
          name: name,
          brand: nil,
          image_url: nil,
          serving_size: serving,
          serving_unit: unit,
          calories: calories,
          protein_g: protein_g,
          carbs_g: carbs_g,
          fat_g: fat_g,
          food_group: group
        )
      end
    end
  end
end
