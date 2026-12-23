-- Prodotti confezionati dal dataset ufficiale di Open Food Facts (licenza ODbL 1.0).
-- Si lancia con DuckDB e scrive prodotti.jsonl, che poi scripts/prodotti.mjs pulisce.
-- Attenzione: legge da internet qualche centinaio di MB. Meglio non da telefono.
create table it as
  select file_row_number r, code, lang, scans_n
  from read_parquet('https://huggingface.co/datasets/openfoodfacts/product-database/resolve/main/food.parquet', file_row_number = true)
  where list_contains(countries_tags, 'en:italy') and scans_n >= 5;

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
