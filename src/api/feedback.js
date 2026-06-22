import http from '@/utils/request'

export default {
  submitFeedback(data) {
    return http.post('/api/feedback/ajaxSave', data)
  }
}
