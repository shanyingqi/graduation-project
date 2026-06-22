import axios from 'axios'
import { Message } from 'element-ui'
import auth from '@/utils/auth'

const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  withCredentials: true,
  timeout: 10000
})

// 需要跳转登录页的响应 code 集合
const AUTH_EXPIRED_CODES = [10, 11, 401]

const whiteList = [
  '/api/user/ajaxLogin',
  '/api/user/ajaxSave',
  '/api/products/ajaxListIndex',
  '/api/products/list',
  '/api/products/getById/',
  '/api/user/ajaxListIndex',
  '/api/news/ajaxList',
  '/api/news/list',
  '/api/news/getById/',
  '/api/review/ajaxList',
  '/api/merchant/',
  '/weChat/weChatLogin',
  '/weChat/weChatRegister',
  '/api/user/forgotPwd'
]

// 跳转登录页（防抖，避免多个接口同时返回未登录时重复跳转）
let isRedirecting = false
function redirectToLogin(msg) {
  const router = require('@/router').default
  if (isRedirecting) return
  isRedirecting = true

  Message.warning(msg || '请重新登录')

  auth.clear()
  router.push('/login')

  setTimeout(() => {
    isRedirecting = false
  }, 1500)
}

// 未登录错误标记，页面 catch 中可通过 error.isAuthError 跳过提示
class AuthError extends Error {
  constructor(message) {
    super(message)
    this.isAuthError = true
  }
}

http.interceptors.request.use(
  config => {
    const token = auth.getToken()

    // 有 token 就一定携带在 header 中
    if (token) {
      config.headers['token'] = token
    }

    // 非白名单接口：没有 token 直接跳转登录页
    if (!whiteList.some(url => config.url.includes(url))) {
      if (!token) {
        console.warn('[request.js]', 'Token为空，跳转到登录页面')
        redirectToLogin('请先登录')
        return Promise.reject(new AuthError('未登录'))
      }

      const userId = auth.getUserId()
      if (userId && config.method === 'get') {
        config.params = {
          ...config.params,
          userId
        }
      }
    }

    return config
  },
  error => {
    console.error('[request.js]', '请求错误:', error)
    return Promise.reject(error)
  }
)

http.interceptors.response.use(
  response => {
    console.log('[request.js]', '=== 响应成功 ===')
    console.log('[request.js]', '响应状态:', response.status)
    console.log('[request.js]', '响应:', response)
    console.log('[request.js]', '响应数据:', response.data)
    console.log('[request.js]', '================')

    if (response.data.code !== 0) {
      const errorMessage = response.data.msg || '请求失败'
      console.error('[request.js]', '业务错误:', errorMessage)

      // code 10: 登录已过期, code 11: 请先登录, code 401: 未授权
      if (AUTH_EXPIRED_CODES.includes(response.data.code)) {
        redirectToLogin(errorMessage)
        return Promise.reject(new AuthError(errorMessage))
      }
    }

    return response
  },
  error => {
    console.log('[request.js]', '=== 响应失败 ===')
    console.error('[request.js]', '错误对象:', error)
    console.error('[request.js]', '错误信息:', error.message)
    console.error('[request.js]', '错误响应:', error.response)
    console.error('[request.js]', '================')

    if (error.response && error.response.status === 401) {
      redirectToLogin('登录已过期，请重新登录')
    }

    return Promise.reject(error)
  }
)

export default http
