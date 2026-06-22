import http from '@/utils/request'

export default {
  http,

  chatFriend(userId, friendId) {
    console.log('[chat.js][chatFriend]', '调用 chatFriend，userId:', userId, 'friendId:', friendId)
    return http.get(`/api/chat/chatFriend/${userId}/${friendId}`)
  },

  getChatMessage(keyId) {
    console.log('[chat.js][getChatMessage]', '调用 getChatMessage，keyId:', keyId)
    return http.get(`/api/chat/getChatMessage/${keyId}`)
  },

  saveMessage(data) {
    console.log('[chat.js][saveMessage]', '调用 saveMessage，数据:', data)
    return http.post('/api/chat/ajaxSave', data)
  }
}
