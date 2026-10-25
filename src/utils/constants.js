// 商品状态：0-下架, 1-上架, 2-已售出
export const GOODS_STATUS = {
  0: { text: '已下架', type: 'info' },
  1: { text: '在售', type: 'success' },
  2: { text: '已售出', type: 'warning' }
}

export function goodsStatus(status) {
  return GOODS_STATUS[status] || { text: '未知', type: 'info' }
}

// 成色白名单（与后端 Goods.CONDITIONS 精确匹配）
export const GOODS_CONDITIONS = [
  '全新',
  '几乎全新',
  '轻微使用痕迹',
  '明显使用痕迹',
  '有瑕疵可正常使用'
]

// 校区白名单（与后端 Goods.CAMPUSES 精确匹配，发布单选与集市筛选共用这一份）。
// 刻意不做成分类：校区管"在哪面交"、分类管"是什么"，两个维度要能叠加筛选
export const GOODS_CAMPUSES = [
  '黄家湖校区',
  '青山校区'
]

// 订单状态：0-待卖家确认, 1-卖家已确认, 2-已完成, 3-已取消
export const ORDER_STATUS = {
  0: '待卖家确认',
  1: '卖家已确认',
  2: '已完成',
  3: '已取消'
}

export const ORDER_STATUS_TYPE = {
  0: 'warning',
  1: 'primary',
  2: 'success',
  3: 'info'
}

export function orderStatus(status) {
  return ORDER_STATUS[status] || '未知'
}

export function orderStatusType(status) {
  return ORDER_STATUS_TYPE[status] || 'info'
}

// 举报状态：0-待处理, 1-已处理, 2-已驳回
export const REPORT_STATUS = {
  0: { text: '待处理', type: 'warning' },
  1: { text: '已处理', type: 'success' },
  2: { text: '已驳回', type: 'info' }
}

export function reportStatus(status) {
  return REPORT_STATUS[status] || { text: '未知', type: 'info' }
}

// 举报对象类型
export const REPORT_TARGET = {
  goods: '商品',
  comment: '评论'
}

// 站内信类型
export const NOTICE_TYPE = {
  order: { text: '订单', type: 'primary' },
  collect: { text: '收藏', type: 'danger' },
  comment: { text: '评论', type: 'success' },
  system: { text: '系统', type: 'warning' }
}
