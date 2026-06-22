import http from '@/utils/request'

export default {
  http,

  register(data) {
    console.log('[register.js][register]', '调用 register，数据:', data)
    return http.post('/weChat/weChatRegister', data)
  }
}
