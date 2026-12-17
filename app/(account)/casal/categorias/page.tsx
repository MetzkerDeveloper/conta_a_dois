import { loadSettings, type SearchParams } from '@/features/finance/queries';
import { CategoryManager } from '@/features/finance/components/category-manager';

export default async function CategoriesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const data = await loadSettings(await searchParams, '/casal/categorias');
  return <CategoryManager categories={data.categories} />;
}
