/**
 * Один раз переносит товары из src/data/products.json в Neon.
 * Запуск: задай DATABASE_URL и выполни из корня проекта:
 *   node scripts/seed-neon.mjs
 * Или: npx dotenv -e .env -- node scripts/seed-neon.mjs
 */
import { neon } from "@neondatabase/serverless";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("Задай переменную DATABASE_URL (connection string из Neon).");
  process.exit(1);
}

const sql = neon(connectionString);
const path = join(__dirname, "..", "src", "data", "products.json");
const products = JSON.parse(readFileSync(path, "utf-8"));

console.log(`Найдено товаров в JSON: ${products.length}. Вставка в Neon...`);

for (const p of products) {
  await sql`
    INSERT INTO products (id, title, price, description, image, full_description, in_stock, category, is_glass, is_unbreakable)
    VALUES (
      ${p.id},
      ${p.title},
      ${p.price},
      ${p.description ?? ""},
      ${p.image ?? ""},
      ${p.fullDescription ?? null},
      ${p.inStock ?? true},
      ${p.category ?? null},
      ${p.isGlass ?? true},
      ${p.isUnbreakable ?? false}
    )
    ON CONFLICT (id) DO UPDATE SET
      title = EXCLUDED.title,
      price = EXCLUDED.price,
      description = EXCLUDED.description,
      image = EXCLUDED.image,
      full_description = EXCLUDED.full_description,
      in_stock = EXCLUDED.in_stock,
      category = EXCLUDED.category,
      is_glass = EXCLUDED.is_glass,
      is_unbreakable = EXCLUDED.is_unbreakable
  `;
}

console.log("Готово. Товары загружены в Neon.");
