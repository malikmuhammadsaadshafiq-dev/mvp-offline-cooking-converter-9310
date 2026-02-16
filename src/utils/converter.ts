export const volumeUnits = ['ml', 'l', 'tsp', 'tbsp', 'cup', 'fl_oz'] as const;
export const weightUnits = ['g', 'kg', 'oz', 'lb'] as const;
export const allUnits = [...volumeUnits, ...weightUnits] as const;

export type Unit = typeof allUnits[number];
export type VolumeUnit = typeof volumeUnits[number];
export type WeightUnit = typeof weightUnits[number];

const toMl: Record<Unit, number> = {
  ml: 1,
  l: 1000,
  tsp: 4.92892,
  tbsp: 14.7868,
  cup: 236.588,
  fl_oz: 29.5735,
  g: 1,
  kg: 1000,
  oz: 28.3495,
  lb: 453.592,
};

export function isVolumeUnit(unit: Unit): boolean {
  return volumeUnits.includes(unit as VolumeUnit);
}

export function isWeightUnit(unit: Unit): boolean {
  return weightUnits.includes(unit as WeightUnit);
}

export function convert(
  value: number,
  from: Unit,
  to: Unit,
  density: number = 1
): number {
  if (value === 0) return 0;
  
  const fromIsVolume = isVolumeUnit(from);
  const toIsVolume = isVolumeUnit(to);
  
  if (fromIsVolume && toIsVolume) {
    const ml = value * toMl[from];
    return ml / toMl[to];
  }
  
  if (!fromIsVolume && !toIsVolume) {
    const grams = value * toMl[from];
    return grams / toMl[to];
  }
  
  if (fromIsVolume && !toIsVolume) {
    const ml = value * toMl[from];
    const grams = ml * density;
    return grams / toMl[to];
  }
  
  const grams = value * toMl[from];
  const ml = grams / density;
  return ml / toMl[to];
}

export function formatNumber(num: number): string {
  if (num === 0) return '0';
  if (num < 0.01) return num.toExponential(2);
  if (num < 1) return num.toFixed(2);
  if (num < 100) return num.toFixed(1);
  return Math.round(num).toString();
}

export function getUnitLabel(unit: Unit): string {
  const labels: Record<Unit, string> = {
    ml: 'mL',
    l: 'L',
    tsp: 'tsp',
    tbsp: 'Tbsp',
    cup: 'cup',
    fl_oz: 'fl oz',
    g: 'g',
    kg: 'kg',
    oz: 'oz',
    lb: 'lb',
  };
  return labels[unit];
}