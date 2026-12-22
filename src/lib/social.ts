const FOLLOWS_KEY = 'privata.follows.v1'
const LIKES_KEY = 'privata.post-likes.v1'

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
