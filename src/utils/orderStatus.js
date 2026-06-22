/** 订单状态文案（与 Orders.vue / OrderDetail.vue 一致） */
export const ORDER_STATUS_TEXT = {
  0: '未支付',
  1: '已支付',
  2: '配送中',
  3: '已送达',
  4: '已签收',
  5: '退货申请',
  6: '同意退货',
  7: '退货完成',
  8: '交易完成',
  9: '拒绝退货',
  10: '退款'
}

export function getOrderStatusText(state) {
  return ORDER_STATUS_TEXT[String(state)] || '未知'
}

/**
 * 三阶段时间轴：待付款 → 待发货 → 已完成
 * status: wait | process | finish | warning
 */
export function buildOrderTimeline(state) {
  const s = String(state ?? '')
  const paid = s !== '0'
  const inShipping = ['1', '2', '3'].includes(s)
  const completed = ['4', '8'].includes(s)
  const afterSale = ['5', '6', '7', '9', '10'].includes(s)

  function stepStatus(index) {
    if (index === 0) {
      if (s === '0') return 'process'
      return 'finish'
    }
    if (index === 1) {
      if (!paid) return 'wait'
      if (inShipping) return 'process'
      if (completed || afterSale || Number(s) >= 4) return 'finish'
      return 'wait'
    }
    if (index === 2) {
      if (completed) return 'finish'
      if (afterSale) return 'warning'
      return 'wait'
    }
    return 'wait'
  }

  const steps = [
    {
      key: 'pay',
      title: '待付款',
      description: '提交订单后请尽快完成支付',
      status: stepStatus(0)
    },
    {
      key: 'ship',
      title: '待发货',
      description: '商家确认款项后安排发货/面交',
      status: stepStatus(1)
    },
    {
      key: 'done',
      title: '已完成',
      description: '签收或交易完成后订单结束',
      status: stepStatus(2)
    }
  ]

  let extraNote = ''
  if (afterSale) {
    extraNote = `当前处于售后流程：${getOrderStatusText(s)}`
  } else if (s === '2') {
    extraNote = '商品配送中，请留意取货通知'
  } else if (s === '3') {
    extraNote = '商品已送达，请确认签收'
  }

  return { steps, extraNote, currentStatusText: getOrderStatusText(s) }
}

export function timelineItemType(status) {
  const map = {
    finish: 'success',
    process: 'primary',
    warning: 'warning',
    wait: 'info'
  }
  return map[status] || 'info'
}
