const PLACEHOLDER =
  'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNDAiIGhlaWdodD0iMTgwIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImciIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIxIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiMxYjk0YTYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwZDU5NjciLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iMjQwIiBoZWlnaHQ9IjE4MCIgcng9IjEwIiBmaWxsPSJ1cmwoI2cpIi8+PGcgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmZmZmIiBzdHJva2Utb3BhY2l0eT0iMC41NSIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHg9IjkyIiB5PSI1OCIgd2lkdGg9IjU2IiBoZWlnaHQ9IjQ0IiByeD0iNiIvPjxjaXJjbGUgY3g9IjEwOCIgY3k9IjczIiByPSI1Ii8+PHBhdGggZD0iTTk2IDk2IGwxNC0xMyAxMCA5IDgtNyAxNiAxMyIvPjwvZz48dGV4dCB4PSIxMjAiIHk9IjEzMiIgZm9udC1mYW1pbHk9InNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTMiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC43MikiIHRleHQtYW5jaG9yPSJtaWRkbGUiPuaaguaXoOWbvueJhzwvdGV4dD48L3N2Zz4='

// 金额格式化
export function money(v) {
  if (v === null || v === undefined || v === '') return '0.00'
  const n = Number(v)
  return Number.isNaN(n) ? '0.00' : n.toFixed(2)
}

// 图片地址，空时返回占位图
export function imgSrc(url) {
  return url || PLACEHOLDER
}

// 用户显示名
export function displayName(user) {
  if (!user) return '未知用户'
  return user.nickname || user.username || '用户' + user.id
}
