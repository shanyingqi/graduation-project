const ASSET_BASE_URL = (import.meta.env.VITE_ASSET_BASE_URL || '').replace(/\/$/, '')

export const DEFAULT_AVATAR =
  'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534b55b7ab.jpeg'

export function resolveAssetUrl(url) {
  if (!url) return ''
  if (/^https?:\/\//.test(url)) return url
  const normalizedPath = url.startsWith('/') ? url : `/${url}`
  return `${ASSET_BASE_URL}${normalizedPath}`
}

/** 当前登录用户或任意带 imgUrl/avatar 的对象 */
export function resolveUserAvatar(user) {
  if (!user) return DEFAULT_AVATAR
  const url = user.imgUrl || user.avatar
  return resolveAssetUrl(url) || DEFAULT_AVATAR
}

