const storageKey = userId => `campus_message_read_${userId}`

export function getLocalReadIds(userId) {
  if (!userId) return new Set()
  try {
    const list = JSON.parse(localStorage.getItem(storageKey(userId)) || '[]')
    return new Set(Array.isArray(list) ? list : [])
  } catch {
    return new Set()
  }
}

export function saveLocalReadId(userId, messageId) {
  if (!userId || !messageId) return
  const set = getLocalReadIds(userId)
  set.add(String(messageId))
  localStorage.setItem(storageKey(userId), JSON.stringify([...set]))
}

export function saveLocalReadIds(userId, messageIds) {
  if (!userId || !messageIds || !messageIds.length) return
  const set = getLocalReadIds(userId)
  messageIds.forEach(id => set.add(String(id)))
  localStorage.setItem(storageKey(userId), JSON.stringify([...set]))
}

export function isLocallyRead(userId, messageId) {
  return getLocalReadIds(userId).has(String(messageId))
}
