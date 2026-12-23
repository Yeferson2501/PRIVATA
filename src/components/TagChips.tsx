import { Link } from 'react-router-dom'
import { exploreTagHref, tagLabel, tagsOf } from '../lib/tags'

export function TagChips({
  tags,
  size = 'small',
  onRemove,
}: {
  tags: readonly string[]
  size?: 'small' | 'active'
  onRemove?: (tag: string) => void
}) {
  const list = tagsOf({ tags })
  if (list.length === 0) return null
  return (
    <ul className={size === 'active' ? 'tag-chips is-active' : 'tag-chips'}>
      {list.map((tag) => (
        <li key={tag}>
          {onRemove ? (
            <button
              type="button"
              className="tag-chip is-on"
              onClick={() => onRemove(tag)}
              aria-label={`Quitar etiqueta ${tagLabel(tag)}`}
            >
              {tagLabel(tag)}
              <span aria-hidden="true">×</span>
            </button>
          ) : (
            <Link className="tag-chip" to={exploreTagHref(tag)}>
              {tagLabel(tag)}
            </Link>
          )}
        </li>
      ))}
    </ul>
  )
}
