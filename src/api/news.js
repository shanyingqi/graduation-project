import http from '@/utils/request'

export default {
  http,
  
  getNewsList(params) {
    console.log('[news.js][getNewsList]', '调用 getNewsList，参数:', params)
    return http.get('/api/news/list', { params })
  },

  getNewsById(id) {
    console.log('[news.js][getNewsById]', '调用 getNewsById，ID:', id)
    return http.get(`/api/news/getById/${id}`)
  },

  saveNews(data) {
    console.log('[news.js][saveNews]', '调用 saveNews，数据:', data)
    return http.post('/api/news/ajaxSave', data)
  },

  updateNews(data) {
    console.log('[news.js][updateNews]', '调用 updateNews，数据:', data)
    return http.post('/api/news/ajaxUpdate', data)
  },

  deleteNews(id) {
    console.log('[news.js][deleteNews]', '调用 deleteNews，ID:', id)
    return http.post(`/api/news/ajaxRemove/${id}`)
  },
    getAllNewsList(params) {
        console.log('[news.js][getAllNewsList]', '调用 getAllNewsList，参数:', params)
        return http.get('/api/news/ajaxList', { params })
    },
    uploadImage(file) {
        console.log('[news.js][uploadImage]', '调用 uploadImage，文件:', file)
        const formData = new FormData()
        formData.append('file', file)
        return http.post('/api/common/sysFile/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        })
    },
}
