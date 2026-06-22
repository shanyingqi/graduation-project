import http from '@/utils/request'

export default {
  http,
  
  getTypeList(params) {
    console.log('[types.js][getTypeList]', '调用 getTypeList，参数:', params)
    return http.get('/api/type/list', { params })
  },

  getTypeById(id) {
    console.log('[types.js][getTypeById]', '调用 getTypeById，ID:', id)
    return http.get(`/api/type/getById/${id}`)
  },

  saveType(data) {
    console.log('[types.js][saveType]', '调用 saveType，数据:', data)
    return http.post('/api/type/ajaxSave', data)
  },

  updateType(data) {
    console.log('[types.js][updateType]', '调用 updateType，数据:', data)
    return http.post('/api/type/ajaxUpdate', data)
  },

  deleteType(id) {
    console.log('[types.js][deleteType]', '调用 deleteType，ID:', id)
    return http.post(`/api/type/ajaxRemove/${id}`)
  },

  getAllTypes() {
    console.log('[types.js][getAllTypes]', '调用 getAllTypes')
    return http.get('/api/type/ajaxList')
  }
}
