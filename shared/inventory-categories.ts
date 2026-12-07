export const equipmentCategories = [
  'Drill presses', 'Milling machines', 'Lathes', 'Welding machines', 'Saws', 'Grinders', 'Press brakes'
] as const

export const categories = [
  'Sheet & plate', 'Tubing', 'Angle', 'Flat bar', 'Round bar',
  ...equipmentCategories, 'Other'
] as const

export type Category = typeof categories[number]
