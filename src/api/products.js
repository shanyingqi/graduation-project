import http from '@/utils/request'
import auth from '@/utils/auth'

export default {
  http,
  
  getProductsList(params) {
    console.log('[products.js][getProductsList]', '调用 getProductsList，参数:', params)
    return http.get('/api/products/list', { params })
  },

  getProductById(id) {
    console.log('[products.js][getProductById]', '调用 getProductById，ID:', id)
    return http.get(`/api/products/getById/${id}`)
  },

  /** 管理端详情：本人商品或管理员，含待审/驳回 */
  getManageProductById(id) {
    return http.get(`/api/products/manage/getById/${id}`, {
      params: { createBy: auth.getUserId() }
    })
  },

  saveProduct(data) {
    console.log('[products.js][saveProduct]', '调用 saveProduct，数据:', data)
    return http.post('/api/products/ajaxSave', data)
  },

  updateProduct(data) {
    console.log('[products.js][updateProduct]', '调用 updateProduct，数据:', data)
    return http.post('/api/products/ajaxUpdate', data)
  },

  deleteProduct(id) {
    console.log('[products.js][deleteProduct]', '调用 deleteProduct，ID:', id)
    return http.post(`/api/products/ajaxRemove/${id}`)
  },

  uploadImage(file) {
    console.log('[products.js][uploadImage]', '调用 uploadImage，文件:', file)
    const formData = new FormData()
    formData.append('file', file)
    return http.post('/api/common/sysFile/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },
    getAllProductsList(params) {
        console.log('[products.js][getAllProductsList]', '调用 ajaxList，参数:', params)
        return http.get('/api/products/ajaxList', { params })
    },
    getAllProductsListIndex() {
        console.log('[products.js][getAllProductsListIndex]', '调用 getAllProductsListIndex')
        return http.get('/api/products/ajaxListIndex')
    }

}
