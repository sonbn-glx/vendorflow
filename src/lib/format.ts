export const money = (value: number, compact = true) => new Intl.NumberFormat('vi-VN', {
  style: 'currency', currency: 'VND', notation: compact ? 'compact' : 'standard', maximumFractionDigits: compact ? 1 : 0,
}).format(value)

export const number = (value: number) => new Intl.NumberFormat('en-US').format(value)

export const date = (value: string) => new Intl.DateTimeFormat('en-GB', {
  day: '2-digit', month: 'short', year: 'numeric',
}).format(new Date(`${value}T00:00:00`))
