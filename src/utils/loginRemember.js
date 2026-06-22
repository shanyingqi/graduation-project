const REMEMBER_KEY = 'login_remember'
const USERNAME_KEY = 'login_username'

/** 读取「记住我」保存的用户名（不保存密码） */
export function loadRememberedLogin() {
  const remember = localStorage.getItem(REMEMBER_KEY) === '1'
  const username = remember ? (localStorage.getItem(USERNAME_KEY) || '') : ''
  return { remember, username }
}

export function saveRememberedLogin(remember, username) {
  if (remember && username) {
    localStorage.setItem(REMEMBER_KEY, '1')
    localStorage.setItem(USERNAME_KEY, String(username).trim())
  } else {
    localStorage.removeItem(REMEMBER_KEY)
    localStorage.removeItem(USERNAME_KEY)
  }
}
