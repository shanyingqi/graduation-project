import http from '@/utils/request'

export default {
  http,
  
  getConsultationList(params) {
    console.log('[consultations.js][getConsultationList]', '调用 getConsultationList，参数:', params)
    return http.get('/api/consultation/list', { params })
  },

  getConsultationById(id) {
    console.log('[consultations.js][getConsultationById]', '调用 getConsultationById，ID:', id)
    return http.get(`/api/consultation/getById/${id}`)
  },

  saveConsultation(data) {
    console.log('[consultations.js][saveConsultation]', '调用 saveConsultation，数据:', data)
    return http.post('/api/consultation/ajaxSave', data)
  },

  removeConsultation(id) {
    console.log('[consultations.js][removeConsultation]', '调用 removeConsultation，ID:', id)
    return http.post(`/api/consultation/ajaxRemove/${id}`)
  },

  getFriendList(params) {
    console.log('[consultations.js][getFriendList]', '调用 getFriendList，参数:', params)
    return http.get('/api/friend/list', { params })
  }
}
