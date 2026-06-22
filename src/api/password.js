import http from '@/utils/request'

export default {
  http,

  resetPwd(data) {
    console.log('[password.js][resetPwd]', '调用 resetPwd，数据:', data)
    return http.post('/api/user/resetPwd', data)
  },

  /** 未登录找回密码（需后端实现） */
  forgotPwd(data) {
    return http.post('/api/user/forgotPwd', data)
  }
}
