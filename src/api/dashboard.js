import http from '@/utils/request'

export default {
  http,

  ajaxMerchantProductNum(params) {
    console.log('[dashboard.js][ajaxMerchantProductNum]', '调用 ajaxMerchantProductNum，参数:', params)
    return http.get('/api/chart/ajaxMerchantProductNum', { params })
  },

  ajaxMerchantOrderProductNum(params) {
    console.log('[dashboard.js][ajaxMerchantOrderProductNum]', '调用 ajaxMerchantOrderProductNum，参数:', params)
    return http.get('/api/chart/ajaxMerchantOrderProductNum', { params })
  },

  ajaxOrderProductNum(params) {
    console.log('[dashboard.js][ajaxOrderProductNum]', '调用 ajaxOrderProductNum，参数:', params)
    return http.get('/api/chart/ajaxOrderProductNum', { params })
  },


  ajaxTypeOrderProductNum(params) {
    console.log('[dashboard.js][ajaxTypeOrderProductNum]', '调用 ajaxTypeOrderProductNum，参数:', params)
    return http.get('/api/chart/ajaxTypeOrderProductNum', { params })
  },

  ajaxMerchantRanking(params) {
    console.log('[dashboard.js][ajaxMerchantRanking]', '调用 ajaxMerchantRanking，参数:', params)
    return http.get('/api/chart/ajaxMerchantRanking', { params })
  }
}
