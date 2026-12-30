import 'dotenv/config';
import { inArray } from 'drizzle-orm';
import catalogData from './catalog-seed-data.json' with { type: 'json' };
import { db, pool } from './index.ts';
import { categories, products, productVariants } from './schema.ts';
import type { ProductColor, ProductTag } from '../types/store.ts';

interface SeedCategory {
  id: string;
  label: string;
  image: string;
}

interface SeedProduct {
  id: string;
  slug: string;
  name: string;
  category: string;
  categoryLabel: string;
  price: number;
  salePrice?: number;
  tags: ProductTag[];
  sizes: string[];
  blurb: string;
  details: string[];
  colors: ProductColor[];
  stock: number;
  images: string[];
  imagePosition?: 'top' | 'center' | 'bottom';
}

const CHUNK_SIZE = 50;

function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(items.slice(i, i + size));
  }
  return out;
}

export async function seedCatalog(): Promise<{ categoriesSeeded: number; productsSeeded: number; variantsSeeded: number }> {
  const seedCategories = catalogData.categories as SeedCategory[];
  const seedProducts = catalogData.products as SeedProduct[];

  if (seedCategories.length > 0) {
    await db
      .insert(categories)
      .values(
        seedCategories.map((c, idx) => ({
          slug: c.id,
          label: c.label,
          image: c.image,
          sortOrder: idx,
        }))
      )
      .onConflictDoNothing({ target: categories.slug });
  }

  for (const batch of chunk(seedProducts, CHUNK_SIZE)) {
    await db
      .insert(products)
      .values(
        batch.map((p) => ({
          externalId: p.id,
          slug: p.slug,
          name: p.name,
          categorySlug: p.category,
          categoryLabel: p.categoryLabel,
          price: Math.round(p.price),
          salePrice: p.salePrice && p.salePrice > 0 ? Math.round(p.salePrice) : null,
          tags: p.tags || [],
          sizes: p.sizes || [],
          colors: p.colors || [],
          blurb: p.blurb || '',
          details: p.details || [],
          images: p.images || [],
          imagePosition: p.imagePosition || 'top',
          stock: Math.max(0, Math.round(p.stock || 0)),
          active: true,
        }))
      )
      .onConflictDoNothing({ target: products.externalId });
  }

  const externalIds = seedProducts.map((p) => p.id);
  const productRows: { id: number; externalId: string }[] = [];
  for (const idBatch of chunk(externalIds, 100)) {
    const rows = await db
      .select({ id: products.id, externalId: products.externalId })
      .from(products)
      .where(inArray(products.externalId, idBatch));
    productRows.push(...rows);
  }
  const idByExternal = new Map(productRows.map((r) => [r.externalId, r.id]));

  const variantValues: { productId: number; color: string; size: string; stockQuantity: number }[] = [];
  for (const p of seedProducts) {
    const productId = idByExternal.get(p.id);
    if (!productId) continue;
    const colorNames = p.colors.length > 0 ? p.colors.map((c) => c.name) : ['Standard'];
    const sizeNames = p.sizes.length > 0 ? p.sizes : ['One Size'];
    const perVariant = Math.max(3, Math.ceil((p.stock || 12) / Math.max(1, colorNames.length * sizeNames.length)));
    for (const color of colorNames) {
      for (const size of sizeNames) {
        variantValues.push({
          productId,
          color,
          size,
          stockQuantity: Math.min(50, perVariant),
        });
      }
    }
  }

  for (const vBatch of chunk(variantValues, 200)) {
    await db
      .insert(productVariants)
      .values(vBatch)
      .onConflictDoNothing({
        target: [productVariants.productId, productVariants.color, productVariants.size],
      });
  }

  return {
    categoriesSeeded: seedCategories.length,
    productsSeeded: seedProducts.length,
    variantsSeeded: variantValues.length,
  };
}

const isDirectRun = process.argv[1] && process.argv[1].endsWith('seed.ts');
if (isDirectRun) {
  seedCatalog()
    .then((summary) => {
      console.log('Seed completed:', summary);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exitCode = 1;
    })
    .finally(async () => {
      await pool.end();
    });
}
