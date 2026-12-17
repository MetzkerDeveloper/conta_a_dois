function normalize(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').trim().toLocaleLowerCase('pt-BR');
}
export function filterCategories<T extends { name: string; active: boolean }>(categories: T[], search: string, active: boolean): T[] {
  const term = normalize(search);
  return categories.filter((category) => category.active === active && normalize(category.name).includes(term));
}
