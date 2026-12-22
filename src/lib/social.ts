const FOLLOWS_KEY = 'privata.follows.v1'
const LIKES_KEY = 'privata.post-likes.v1'
const SAVES_KEY = 'privata.post-saves.v1'
const VIP_KEY = 'privata.vip.v1'
const UNLOCKS_KEY = 'privata.post-unlocks.v1'

function readIds(key: string) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return [] as string[]
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item): item is string => typeof item === 'string' && item.length > 0)
  } catch {
    return []
  }
}

function writeIds(key: string, ids: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify([...new Set(ids)]))
    return true
  } catch {
    return false
  }
}

export function readFollows() {
  return readIds(FOLLOWS_KEY)
}

export function isFollowing(id: string) {
  return readFollows().includes(id)
}

export function toggleFollow(id: string) {
  const current = readFollows()
  const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
  writeIds(FOLLOWS_KEY, next)
  return next.includes(id)
}

export function readLikes() {
  return readIds(LIKES_KEY)
}

export function isLiked(id: string) {
  return readLikes().includes(id)
}

export function toggleLike(id: string) {
  const current = readLikes()
  const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
  writeIds(LIKES_KEY, next)
  return next.includes(id)
}

export function readSaves() {
  return readIds(SAVES_KEY)
}

export function isSaved(id: string) {
  return readSaves().includes(id)
}

export function toggleSave(id: string) {
  const current = readSaves()
  const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
  writeIds(SAVES_KEY, next)
  return next.includes(id)
}

export function readVip() {
  return readIds(VIP_KEY)
}

export function isVip(adId: string) {
  return readVip().includes(adId)
}

export function setVip(adId: string, active: boolean) {
  const current = readVip()
  const next = active ? [...current, adId] : current.filter((item) => item !== adId)
  writeIds(VIP_KEY, next)
  return next.includes(adId)
}

export function readUnlocks() {
  return readIds(UNLOCKS_KEY)
}

export function isUnlocked(postId: string) {
  return readUnlocks().includes(postId)
}

export function unlockPost(postId: string) {
  const current = readUnlocks()
  if (!current.includes(postId)) writeIds(UNLOCKS_KEY, [...current, postId])
  return true
}

export function clearUnlocksFor(adId: string) {
  const prefix = `${adId}-post-`
  writeIds(
    UNLOCKS_KEY,
    readUnlocks().filter((item) => !item.startsWith(prefix)),
  )
}

export function canViewExclusive(adId: string, postId: string) {
  return isVip(adId) || isUnlocked(postId)
}
