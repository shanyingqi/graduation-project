import http from '@/utils/request'

export default {
  http,
  
  getCartList(params) {
    console.log('[cart.js][getCartList]', '调用 getCartList，参数:', params)
    return http.get('/api/cart/list', { params })
  },

  getCartById(id) {
    console.log('[cart.js][getCartById]', '调用 getCartById，ID:', id)
    return http.get(`/api/cart/getById/${id}`)
  },

  saveCart(data) {
    console.log('[cart.js][saveCart]', '调用 saveCart，数据:', data)
    return http.post('/api/cart/ajaxSave', data)
  },

  updateCart(data) {
    console.log('[cart.js][updateCart]', '调用 updateCart，数据:', data)
    return http.post('/api/cart/ajaxUpdate', data)
  },

  deleteCart(id) {
    console.log('[cart.js][deleteCart]', '调用 deleteCart，ID:', id)
    return http.delete(`/api/cart/ajaxRemove/${id}`)
  },

  submitOrder(data) {
    console.log('[cart.js][submitOrder]', '调用 submitOrder，数据:', data)
    return http.post('/api/order/ajaxSave', data)
  },
    getAllCartList(params) {
        console.log('[cart.js][getAllCartList]', '调用 getAllCartList，参数:', params)
        return http.get('/api/cart/ajaxList', { params })
    },
}
