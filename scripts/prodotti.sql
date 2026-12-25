-- Prodotti confezionati dal dataset ufficiale di Open Food Facts (licenza ODbL 1.0).
-- Si lancia con DuckDB e scrive prodotti.jsonl, che poi scripts/prodotti.mjs pulisce.
-- Suggerimento: per evitare rate-limit HTTP, scarica prima il file in locale (o passa HF_TOKEN).
-- In alternativa usa il dump CSV ufficiale S3 (en.openfoodfacts.org.products.csv.gz).
create table it as
  select file_row_number r, code, lang, scans_n
  from read_parquet('https://huggingface.co/datasets/openfoodfacts/product-database/resolve/main/food.parquet', file_row_number = true)
  where list_contains(countries_tags, 'en:italy')
    and (
      scans_n >= 2
      or (
        scans_n >= 1
        and regexp_matches(
          lower(coalesce(brands, '')),
          '(esselunga|conad|coop|carrefour|eurospin|lidl|aldi|\bmd\b|pam|despar|selex|consilia|penny|bennet|dec[oò]|tigros|todis|crai|sigma|iper|milbona|italiamo|alesto|vemondo|crownfield|chef select|dolciando|tre mulini|amo essere|pascoli italiani|delizie dal sole|vivi verde|fior fiore|bene\.?s[iì]|verso natura|sapori|mulino bianco|barilla|rummo|de cecco|la molisana|ferrero|kinder|granarolo|parmalat|zymil|galbani|fage|m[uü]ller|danone|yomo|alpro|valsoia|rio mare|findus|orogel|amadori|\baia\b|rovagnati|beretta|negroni|citterio|pavesi|saiwa|misura|galbusera|loacker|riso scotti|mutti|cirio|buitoni|cameo|san carlo|amica chips|san benedetto|estath[eé])'
        )
      )
    );

copy (
  select p.code, i.lang, i.scans_n scansioni, p.product_name nomi, p.brands marche, p.categories_tags categorie,
         p.nova_group nova, p.serving_quantity::varchar porzione,
         map_from_entries(list_transform(
           list_filter(p.nutriments, lambda x: x.name in ('energy-kcal', 'energy-kj', 'energy', 'proteins', 'carbohydrates',
             'sugars', 'fiber', 'fat', 'saturated-fat', 'salt', 'alcohol', 'caffeine')),
           lambda x: struct_pack(k := x.name, v := x."100g"::double))) valori
  from read_parquet('https://huggingface.co/datasets/openfoodfacts/product-database/resolve/main/food.parquet', file_row_number = true) p
  join it i on p.file_row_number = i.r
  order by i.scans_n desc, p.code
) to 'prodotti.jsonl' (format json);
