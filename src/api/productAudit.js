import http from '@/utils/request'

export default {
  http,
  
  getProductAuditList(params) {
    console.log('[productAudit.js][getProductAuditList]', '调用 getProductAuditList，参数:', params)
    return http.get('/api/productAudit/list', { params })
  },

  getProductAuditById(id) {
    console.log('[productAudit.js][getProductAuditById]', '调用 getProductAuditById，ID:', id)
    return http.get(`/api/productAudit/getById/${id}`)
  },

  updateProductAudit(data) {
    console.log('[productAudit.js][updateProductAudit]', '调用 updateProductAudit，数据:', data)
    return http.post('/api/productAudit/ajaxUpdate', data)
  }
}
