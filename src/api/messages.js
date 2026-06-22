import http from '@/utils/request'

export default {
  getMessageList(params) {
    return http.get('/api/message/list', { params })
  },

  markRead(id, createBy) {
    return http.post(`/api/message/read/${id}`, null, { params: { createBy } })
  },

  markAllRead(createBy) {
    return http.post('/api/message/readAll', null, { params: { createBy } })
  }
}
