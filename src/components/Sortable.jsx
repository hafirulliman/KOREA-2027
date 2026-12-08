import { useEffect, useRef, useState } from 'react'
import { GripVertical } from 'lucide-react'

// Move one element of a list from index `from` to index `to`.
export function moveItem(list, from, to) {
  const next = [...list]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

// Move the item with id `id` to position `to`. Uses the id (not the old
// position) so it stays correct if the other phone changed the list meanwhile.
export function moveById(list, id, to, getKey = (i) => i.id) {
  const from = list.findIndex((i) => getKey(i) === id)
  if (from === -1) return list
  return moveItem(list, from, Math.max(0, Math.min(to, list.length - 1)))
}

// A small drag & drop list that works with touch (iPhone) and mouse.
// Uses pointer events because HTML5 drag & drop does not work on touch screens.
// Only the handle starts a drag, so the page can still be scrolled normally.
//
// renderItem(item, { handleProps, dragging }) – spread handleProps on <DragHandle>.
// onReorder(fromIndex, toIndex, key) is called once, when the item is dropped.
export default function SortableList({ items, getKey = (i) => i.id, onReorder, renderItem, className = '', gap = 12, autoScroll = true }) {
  const nodes = useRef(new Map())
  const drag = useRef(null) // mutable drag state (no re-render needed)
  const [view, setView] = useState(null) // { key, index, dy, target } for rendering

  const scrollY = () => (autoScroll ? window.scrollY : 0)

  const update = () => {
    const st = drag.current
    if (!st) return
    const dy = st.clientY + scrollY() - st.startY
    const me = st.rects[st.index]
    const center = me.top + dy + me.height / 2
    // New position = how many other items have their middle above the dragged item's middle
    let target = 0
    st.rects.forEach((r, i) => {
      if (i !== st.index && r.top + r.height / 2 < center) target++
    })
    st.target = target
    setView({ key: st.key, index: st.index, dy, target })
  }

  const tick = () => {
    const st = drag.current
    if (!st) return
    if (autoScroll) {
      const edge = 90
      if (st.clientY < edge) window.scrollBy(0, -Math.ceil((edge - st.clientY) / 5))
      else if (st.clientY > window.innerHeight - edge) window.scrollBy(0, Math.ceil((st.clientY - window.innerHeight + edge) / 5))
    }
    update()
    st.raf = requestAnimationFrame(tick)
  }

  const finish = (commit) => {
    const st = drag.current
    if (!st) return
    cancelAnimationFrame(st.raf)
    drag.current = null
    document.body.style.userSelect = ''
    document.body.style.webkitUserSelect = ''
    setView(null)
    if (commit && st.target !== st.index) onReorder(st.index, st.target, st.key)
  }

  // Stop cleanly if the list disappears mid-drag
  const finishRef = useRef(finish)
  finishRef.current = finish
  useEffect(() => () => finishRef.current(false), [])

  const start = (e, index, key) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    if (drag.current) return
    e.preventDefault()
    e.currentTarget.setPointerCapture?.(e.pointerId)
    const sy = scrollY()
    const rects = items.map((it) => {
      const r = nodes.current.get(getKey(it)).getBoundingClientRect()
      return { top: r.top + sy, height: r.height }
    })
    drag.current = { index, key, pointerId: e.pointerId, clientY: e.clientY, startY: e.clientY + sy, rects, target: index, raf: 0 }
    document.body.style.userSelect = 'none'
    document.body.style.webkitUserSelect = 'none'
    setView({ key, index, dy: 0, target: index })
    drag.current.raf = requestAnimationFrame(tick)
  }

  const handleProps = (index, key) => ({
    onPointerDown: (e) => start(e, index, key),
    onPointerMove: (e) => {
      if (drag.current && e.pointerId === drag.current.pointerId) drag.current.clientY = e.clientY
    },
    onPointerUp: (e) => {
      if (drag.current && e.pointerId === drag.current.pointerId) {
        drag.current.clientY = e.clientY
        update()
        finish(true)
      }
    },
    onPointerCancel: () => finish(false),
    onLostPointerCapture: () => finish(true),
  })

  const othersCount = items.length - 1
  const moved = view && view.target !== view.index

  return (
    <div className={className}>
      {items.map((item, index) => {
        const key = getKey(item)
        const isDragging = view?.key === key
        // Where to draw the green "drop here" line
        let lineTop = false
        let lineBottom = false
        if (moved && !isDragging) {
          const posAmongOthers = index - (index > view.index ? 1 : 0)
          lineTop = posAmongOthers === view.target
          lineBottom = posAmongOthers === othersCount - 1 && view.target === othersCount
        }
        return (
          <div
            key={key}
            ref={(el) => (el ? nodes.current.set(key, el) : nodes.current.delete(key))}
            className={`relative ${isDragging ? 'z-30 scale-[1.02] drop-shadow-xl' : ''}`}
            style={isDragging ? { transform: `translateY(${view.dy}px)` } : undefined}
          >
            {lineTop && <DropLine style={{ top: -(gap / 2) - 2 }} />}
            {renderItem(item, { handleProps: handleProps(index, key), dragging: isDragging })}
            {lineBottom && <DropLine style={{ bottom: -(gap / 2) - 2 }} />}
          </div>
        )
      })}
    </div>
  )
}

function DropLine({ style }) {
  return <div className="pointer-events-none absolute inset-x-0 z-20 h-1 rounded-full bg-emerald-500" style={style} aria-hidden="true" />
}

export function DragHandle({ label = 'Drag to reorder', className = '', ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex h-9 w-9 shrink-0 cursor-grab touch-none select-none items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-navy-900 active:cursor-grabbing ${className}`}
      style={{ touchAction: 'none', WebkitTouchCallout: 'none' }}
      {...props}
    >
      <GripVertical size={18} />
    </button>
  )
}
