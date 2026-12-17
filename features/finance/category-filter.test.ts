import { expect, it } from 'vitest';
import { filterCategories } from './category-filter';

const categories = [{ name: 'Saúde', active: true }, { name: 'Viagens', active: false }, { name: 'Moradia', active: true }];
it('busca categorias ignorando acentos e maiúsculas, sem misturar situações', () => {
  expect(filterCategories(categories, ' SAUDE ', true)).toEqual([categories[0]]);
  expect(filterCategories(categories, '', false)).toEqual([categories[1]]);
  expect(filterCategories(categories, 'viagens', true)).toEqual([]);
  expect(filterCategories(categories, '', true)).toEqual([categories[0], categories[2]]);
});
