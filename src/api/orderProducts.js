import http from '@/utils/request'

export default {
  http,
  
  getOrderProductsList(params) {
    console.log('[orderProducts.js][getOrderProductsList]', '调用 getOrderProductsList，参数:', params)
    return http.get('/api/orderProduct/list', { params })
  },

  getOrderProductById(id) {
    console.log('[orderProducts.js][getOrderProductById]', '调用 getOrderProductById，ID:', id)
    return http.get(`/api/orderProduct/getById/${id}`)
  },

  saveOrderProduct(data) {
    console.log('[orderProducts.js][saveOrderProduct]', '调用 saveOrderProduct，数据:', data)
    return http.post('/api/orderProduct/ajaxSave', data)
  },

  updatePOrderroduct(data) {
    console.log('[orderProducts.js][updatePOrderroduct]', '调用 updatePOrderroduct，数据:', data)
    return http.post('/api/orderProduct/ajaxUpdate', data)
  },

  deleteOrderProduct(id) {
    console.log('[orderProducts.js][deleteOrderProduct]', '调用 deleteOrderProduct，ID:', id)
    return http.delete(`/api/orderProduct/ajaxRemove/${id}`)
  }

}
