import http from '@/utils/request'

export default {
  http,
  
  getOrderList(params) {
    console.log('[orders.js][getOrderList]', '调用 getOrderList，参数:', params)
    return http.get('/api/order/list', { params })
  },
    updateOrder(data) {
        console.log('[orders.js][updateOrder]', '调用 updateOrder，数据:', data)
        return http.post('/api/order/ajaxUpdate', data)
    },
  getOrderById(id) {
    console.log('[orders.js][getOrderById]', '调用 getOrderById，ID:', id)
    return http.get(`/api/order/getById/${id}`)
  }
}
