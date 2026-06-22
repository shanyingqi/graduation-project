import http from '@/utils/request'

export default {
  http,
  
  getReviewList(params) {
    console.log('[reviews.js][getReviewList]', '调用 getReviewList，参数:', params)
    return http.get('/api/review/list', { params })
  },
    saveReview(data) {
        console.log('[reviews.js][saveReview]', '调用 saveReview，数据:', data)
        return http.post('/api/review/ajaxSave', data)
    },
  removeReview(id) {
    console.log('[reviews.js][removeReview]', '调用 removeReview，ID:', id)
    return http.post(`/api/review/ajaxRemove/${id}`)
  },
    ajaxReviewList(params) {
        console.log('[reviews.js][ajaxReviewList]', '调用 ajaxReviewList，参数:', params)
        return http.get('/api/review/ajaxList', { params })
    }
}
