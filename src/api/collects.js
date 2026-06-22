import http from '@/utils/request'

export default {
  http,
  
  getCollectList(params) {
    console.log('[collects.js][getCollectList]', '调用 getCollectList，参数:', params)
    return http.get('/api/collect/list', { params })
  },

  removeCollect(id) {
    console.log('[collects.js][removeCollect]', '调用 removeCollect，ID:', id)
    return http.delete(`/api/collect/ajaxRemove/${id}`)
  },
    saveCollect(data) {
        console.log('[collects.js][saveCollect]', '调用 saveCollect，数据:', data)
        return http.post('/api/collect/ajaxSave', data)
    },
    ajaxIsFavorited(params) {
        console.log('[collects.js][ajaxIsFavorited]', '调用 ajaxIsFavorited，参数:', params)
        return http.post('/api/collect/ajaxIsFavorited', params)
    },
}
