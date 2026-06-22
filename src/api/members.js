import http from '@/utils/request'
import auth from '@/utils/auth'

export default {
  http,

  getMineStats() {
    return http.get('/api/user/mineStats', {
      params: { createBy: auth.getUserId() }
    })
  },

  getMemberList(params) {
    console.log('[members.js][getMemberList]', '调用 getMemberList，参数:', params)
    return http.get('/api/user/list', { params })
  },

  getMemberById(id) {
    console.log('[members.js][getMemberById]', '调用 getMemberById，ID:', id)
    return http.get(`/api/user/getById/${id}`)
  },

  saveMember(data) {
    console.log('[members.js][saveMember]', '调用 saveMember，数据:', data)
    return http.post('/api/user/ajaxSave', data)
  },

  updateMember(data) {
    console.log('[members.js][updateMember]', '调用 updateMember，数据:', data)
    return http.post('/api/user/ajaxUpdate', data)
  },

  deleteMember(id) {
    console.log('[members.js][deleteMember]', '调用 deleteMember，ID:', id)
    return http.post(`/api/user/ajaxRemove/${id}`)
  },

  updatePermission(data) {
    console.log('[members.js][updatePermission]', '调用 updatePermission，数据:', data)
    return http.post('/api/user/ajaxUpdate', data)
  },

  resetPassword(data) {
    console.log('[members.js][resetPassword]', '调用 resetPassword，数据:', data)
    return http.post('/api/user/ajaxUpdate', data)
  },

  getAllUserList(params) {
    console.log('[members.js][getAllUserList]', '调用 getAllUserList，参数:', params)
    return http.get('/api/user/ajaxList', { params })
  },

  getAllUserListIndex() {
    console.log('[members.js][getAllUserListIndex]', '调用 getAllUserListIndex')
    return http.get('/api/user/ajaxListIndex')
  },

  adminResetPwd(data) {
    console.log('[members.js][adminResetPwd]', '调用 adminResetPwd，数据:', data)
    return http.post('/api/user/adminResetPwd', data)
  }
}
