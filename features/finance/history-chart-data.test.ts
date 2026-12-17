import { expect, it } from 'vitest';
import { chartHeight, chartScale, chartValue } from './history-chart-data';
it('does not plot projected income for months without transactions',()=>{
  expect(chartValue({started:false,expenseCents:0,outlook:{incomeCents:400000,remainingCents:400000}})).toEqual({income:null,expense:null,remaining:null});
});
it('preserves deficits below the zero baseline and incomplete income as unknown',()=>{
  const rows=[{started:true,expenseCents:500000,outlook:{incomeCents:400000,remainingCents:-100000}},{started:true,expenseCents:1000,outlook:null}];
  const scale=chartScale(rows);
  expect(chartHeight(-100000,scale)).toBe(0);
  expect(chartHeight(500000,scale)).toBe(100);
  expect(chartHeight(0,scale)).toBeGreaterThan(0);
  expect(chartValue(rows[1]!)).toEqual({income:null,expense:1000,remaining:null});
  expect(chartHeight(0,chartScale([]))).toBe(0);
});
