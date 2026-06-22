const TOKEN_KEY = 'token'
const USER_KEY = 'userDO'
const TOKEN_TIME_KEY = 'tokenTime'
const TIMEOUT = 30 * 60 * 1000

let autoLogoutTimer = null

export default {
  setToken(token) {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token)
      localStorage.setItem(TOKEN_TIME_KEY, Date.now().toString())
      this.startAutoLogout()
    } else {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(TOKEN_TIME_KEY)
      this.stopAutoLogout()
    }
  },

  getToken() {
    if (this.isExpired()) {
      this.clear()
      return ''
    }
    return localStorage.getItem(TOKEN_KEY) || ''
  },

  setUser(user) {
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user))
      localStorage.setItem(TOKEN_TIME_KEY, Date.now().toString())
      this.startAutoLogout()
    } else {
      localStorage.removeItem(USER_KEY)
      localStorage.removeItem(TOKEN_TIME_KEY)
      this.stopAutoLogout()
    }
  },

  getUser() {
    if (this.isExpired()) {
      this.clear()
      return null
    }
    const userStr = localStorage.getItem(USER_KEY)
    if (userStr) {
      try {
        return JSON.parse(userStr)
      } catch (e) {
        return null
      }
    }
    return null
  },

  getUserId() {
    const user = this.getUser()
    return user ? user.userId : ''
  },

  getLastActiveTime() {
    const timeStr = localStorage.getItem(TOKEN_TIME_KEY)
    return timeStr ? parseInt(timeStr) : 0
  },

  isExpired() {
    const token = localStorage.getItem(TOKEN_KEY)
    const userStr = localStorage.getItem(USER_KEY)
    if (!token || !userStr) {
      return false
    }
    const lastActiveTime = this.getLastActiveTime()
    const currentTime = Date.now()
    return currentTime - lastActiveTime > TIMEOUT
  },

  refreshTimeout() {
    if (this.isAuthenticated()) {
      localStorage.setItem(TOKEN_TIME_KEY, Date.now().toString())
      this.stopAutoLogout()
      this.startAutoLogout()
    }
  },

  startAutoLogout() {
    this.stopAutoLogout()
    autoLogoutTimer = setTimeout(() => {
      this.clear()
      if (typeof window !== 'undefined') {
        window.location.reload()
      }
    }, TIMEOUT)
  },

  stopAutoLogout() {
    if (autoLogoutTimer) {
      clearTimeout(autoLogoutTimer)
      autoLogoutTimer = null
    }
  },

  clear() {
    this.setToken('')
    this.setUser('')
    localStorage.removeItem(TOKEN_TIME_KEY)
  },

  logout() {
    localStorage.removeItem('cartCount')
    this.clear()
    if (typeof window !== 'undefined') {
      window.location.reload()
    }
  },

  isAuthenticated() {
    const token = this.getToken()
    const user = this.getUser()
    return !!token && !!user && !!user.userId
  }
}
