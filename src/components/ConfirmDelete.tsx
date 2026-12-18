import { useState } from 'react'

export function ConfirmDelete({ onConfirm }: { onConfirm: () => void }) {
  const [open, setOpen] = useState(false)
  if (!open) {
    return (
      <button className="btn btn-danger" type="button" onClick={() => setOpen(true)}>
        Eliminar
      </button>
    )
  }
  return (
    <div className="confirm">
      <p>¿Eliminar este anuncio de este navegador?</p>
      <button className="btn btn-danger" type="button" onClick={onConfirm}>
        Sí, eliminar
      </button>
      <button className="btn btn-ghost" type="button" onClick={() => setOpen(false)}>
        Cancelar
      </button>
    </div>
  )
}
