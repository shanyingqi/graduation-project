import auth from '@/utils/auth'

/** 前台可展示：审核通过且已上架/已售出 */
export function isPublicVisibleProduct(item) {
  if (!item) return false
  const auditOk = String(item.auditState) === '1'
  const state = String(item.state)
  return auditOk && (state === '1' || state === '3')
}

export function filterPublicProducts(list) {
  return (list || []).filter(isPublicVisibleProduct)
}

export function getCurrentUserId() {
  const user = auth.getUser()
  if (!user || user.userId == null || user.userId === '') return null
  return user.userId
}

/** 是否为当前用户发布的商品 */
export function isOwnProduct(item, userId) {
  if (!item || userId == null || userId === '') return false
  const sellerId = item.createBy ?? item.create_by ?? item.merchantId
  if (sellerId == null || sellerId === '') return false
  return String(sellerId) === String(userId)
}

/** 买家浏览场景：排除自己发布的商品 */
export function filterExcludeOwnProducts(list, userId) {
  const uid = userId !== undefined ? userId : getCurrentUserId()
  if (uid == null || uid === '') return list || []
  return (list || []).filter(item => !isOwnProduct(item, uid))
}

/** 收藏等场景：商品不可前台访问时的说明 */
export function getProductUnavailableReason(product) {
  if (!product) return '商品已删除'
  if (product.deleted === 1) return '商品已删除'
  const audit = String(product.auditState ?? '')
  if (audit === '0') return '商品审核中'
  if (audit === '2') return '商品未通过审核'
  if (audit !== '1') return '商品未通过审核'
  const state = String(product.state)
  if (state === '3') return '商品已售出'
  if (state === '2') return '商品已下架'
  if (state === '0') return '商品未上架'
  if (!isPublicVisibleProduct(product)) return '商品已失效'
  return ''
}
