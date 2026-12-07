export const itemConditions = ['New', 'Used', 'Refurbished', 'Needs servicing', 'For parts'] as const

export type ItemCondition = typeof itemConditions[number]
