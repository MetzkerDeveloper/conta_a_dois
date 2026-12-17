type ChartRow = { started: boolean; expenseCents: number; outlook: { incomeCents: number; remainingCents: number } | null };
export function chartValue(row: ChartRow) {
  return { income: row.started && row.outlook ? row.outlook.incomeCents : null, expense: row.started ? row.expenseCents : null, remaining: row.started && row.outlook ? row.outlook.remainingCents : null };
}
export function chartScale(rows: readonly ChartRow[]) {
  const values = rows.flatMap(row => Object.values(chartValue(row)).filter((value): value is number => value !== null));
  const min = Math.min(0,...values);
  const max = Math.max(1,...values);
  // Coordinates only: monetary values remain integer cents.
  const span = BigInt(max)-BigInt(min);
  const ticks = [...new Set([min,0,max,...[1n,2n,3n].map(part => Number(BigInt(min)+span*part/4n))])].sort((a,b)=>a-b);
  // Keep labels spaced apart; the zero gridline remains separate when needed.
  return {min,max,ticks: ticks.filter((tick,index) => index===0 || tick===max || (tick!==0 && (BigInt(tick)-BigInt(ticks[index-1]!))*100n/span>=15n && (BigInt(max)-BigInt(tick))*100n/span>=15n))};
}
export function chartHeight(value: number, scale: {min:number;max:number}) {
  return Number((BigInt(value)-BigInt(scale.min))*10000n/(BigInt(scale.max)-BigInt(scale.min)))/100;
}
