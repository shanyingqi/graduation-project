import http from '@/utils/request'

export default {
  http,
  
  getMemberList(params) {
    console.log('[users.js][getMemberList]', '调用 getMemberList，参数:', params)
    return http.get('/api/user/list', { params })
  },

  getMemberById(id) {
    console.log('[users.js][getMemberById]', '调用 getMemberById，ID:', id)
    return http.get(`/api/user/getById/${id}`)
  },

  saveMember(data) {
    console.log('[users.js][saveMember]', '调用 saveMember，数据:', data)
    return http.post('/api/user/ajaxSave', data)
  },

  updateMember(data) {
    console.log('[users.js][updateMember]', '调用 updateMember，数据:', data)
    return http.post('/api/user/ajaxUpdate', data)
  },

  removeMember(id) {
    console.log('[users.js][removeMember]', '调用 removeMember，ID:', id)
    return http.post(`/api/user/ajaxRemove/${id}`)
  },

  resetPassword(data) {
    console.log('[users.js][resetPassword]', '调用 resetPassword，数据:', data)
    return http.post('/api/user/ajaxResetPassword', data)
  }
}
