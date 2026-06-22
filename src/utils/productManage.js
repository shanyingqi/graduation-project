import productApi from '@/api/products'
import productAuditApi from '@/api/productAudit'
import auth from '@/utils/auth'

/** 超级管理员 */
export function isAdminUser() {
  const user = auth.getUser()
  return user && String(user.userType) === '0'
}

/**
 * 管理端加载商品详情（含待审/驳回/草稿）
 */
export async function loadManageProductById(id) {
  if (isAdminUser()) {
    const res = await productAuditApi.getProductAuditById(id)
    if (res.data.code === 0 && res.data.data) {
      return res.data.data
    }
    throw new Error(res.data.msg || '加载商品详情失败')
  }

  const res = await productApi.getManageProductById(id)
  if (res.data.code === 0 && res.data.data) {
    return res.data.data
  }
  throw new Error(res.data.msg || '加载商品详情失败')
}
