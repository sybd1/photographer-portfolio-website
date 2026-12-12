import { useCallback, useEffect, useRef, useState } from "react"

export default function HeroCarousel({ works, selected, onChange, children }) {
  const heroRef = useRef(null)
  const gestureRef = useRef(null)
  const transitionRef = useRef(null)
  const [motion, setMotion] = useState(null)
  const index = Math.max(0, works.findIndex((work) => work.id === selected?.id))
  const preview = works[index]
  const selectionKey = `${works.map((work) => work.id).join(",")}:${preview?.id}`
  const currentMotion = motion?.source === selectionKey ? motion : null
  const canNavigate = works.length > 1

  const finishTransition = useCallback(() => {
    const pending = transitionRef.current
    if (!pending || pending.source !== selectionKey) return

    transitionRef.current = null
    setMotion(null)
    if (pending.work) onChange(pending.work)
  }, [selectionKey, onChange])

  const navigate = useCallback((step) => {
    if (!canNavigate || gestureRef.current || transitionRef.current?.source === selectionKey) return

    const work = step ? works[(index + step + works.length) % works.length] : null
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMotion(null)
      if (work) onChange(work)
      return
    }

    transitionRef.current = { source: selectionKey, work }
    setMotion({
      source: selectionKey,
      offset: -step * heroRef.current.clientWidth,
      settling: true,
    })
  }, [canNavigate, index, onChange, selectionKey, works])

  useEffect(() => {
    if (!currentMotion?.settling) return
    // Also finish when the browser suppresses a transition (e.g. a hidden tab).
    const timeout = window.setTimeout(finishTransition, 500)
    return () => window.clearTimeout(timeout)
  }, [currentMotion, finishTransition])

  useEffect(() => {
    return () => {
      gestureRef.current = null
      transitionRef.current = null
    }
  }, [selectionKey])

  useEffect(() => {
    function handleKeyDown(event) {
      if (
        event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
        event.shiftKey || !["ArrowLeft", "ArrowRight"].includes(event.key)
      ) return

      const hero = heroRef.current
      const target = event.target
      if (
        target.closest("input, textarea, select, [contenteditable]:not([contenteditable='false'])") ||
        (!hero.contains(target) && target !== document.body && target !== document.documentElement)
      ) return

      const bounds = hero.getBoundingClientRect()
      if (!canNavigate || bounds.bottom <= 0 || bounds.top >= window.innerHeight) return

      event.preventDefault()
      navigate(event.key === "ArrowRight" ? 1 : -1)
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [canNavigate, navigate])

  function handlePointerDown(event) {
    if (
      !canNavigate || !event.isPrimary || event.button !== 0 ||
      gestureRef.current || transitionRef.current?.source === selectionKey ||
      event.target.closest(".index, button, a, input, textarea, select")
    ) return

    gestureRef.current = {
      id: event.pointerId,
      source: selectionKey,
      x: event.clientX,
      y: event.clientY,
      axis: null,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handlePointerMove(event) {
    const gesture = gestureRef.current
    if (gesture?.id !== event.pointerId || gesture.source !== selectionKey) return

    const x = event.clientX - gesture.x
    const y = event.clientY - gesture.y
    if (!gesture.axis && Math.max(Math.abs(x), Math.abs(y)) > 8) {
      gesture.axis = Math.abs(x) > Math.abs(y) * 1.2 ? "x" : "y"
    }
    if (gesture.axis !== "x") return

    setMotion({
      source: selectionKey,
      offset: Math.max(-event.currentTarget.clientWidth, Math.min(event.currentTarget.clientWidth, x)),
      settling: false,
    })
  }

  function releasePointer(event, cancelled = false) {
    const gesture = gestureRef.current
    if (gesture?.id !== event.pointerId) return

    gestureRef.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    if (gesture.source !== selectionKey || gesture.axis !== "x") return

    const distance = event.clientX - gesture.x
    const threshold = Math.max(40, Math.min(100, event.currentTarget.clientWidth * 0.14))
    navigate(!cancelled && Math.abs(distance) >= threshold ? (distance < 0 ? 1 : -1) : 0)
  }

  if (!preview) return null

  const slides = canNavigate ? [-1, 0, 1] : [0]

  return (
    <div
      ref={heroRef}
      className={`hero ${currentMotion && !currentMotion.settling ? "hero--dragging" : ""}`}
      role="region"
      aria-roledescription="carousel"
      aria-label="Selected work photographs"
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={releasePointer}
      onPointerCancel={(event) => releasePointer(event, true)}
      onLostPointerCapture={(event) => releasePointer(event, true)}
    >
      <div
        key={selectionKey}
        className={`hero__track ${currentMotion?.settling ? "hero__track--settling" : ""}`}
        style={{ transform: `translate3d(${currentMotion?.offset || 0}px, 0, 0)` }}
        onTransitionEnd={(event) => {
          if (event.target === event.currentTarget && event.propertyName === "transform") {
            finishTransition()
          }
        }}
      >
        {slides.map((position) => {
          const work = works[(index + position + works.length) % works.length]
          return (
            <img
              key={`${position}:${work.id}`}
              className="hero__image"
              src={work.cover}
              alt={position === 0 ? `${work.title} photograph` : ""}
              aria-hidden={position !== 0}
              draggable={false}
              fetchPriority={position === 0 ? "high" : "low"}
              style={{
                transform: `translateX(${position * 100}%)`,
                objectPosition: work.coverPosition || "50% 24%",
              }}
            />
          )
        })}
      </div>
      <div className="hero__veil" />
      {children}
      <button
        className="hero__arrow hero__arrow--previous"
        type="button"
        aria-label="Previous photograph"
        disabled={!canNavigate}
        onClick={() => navigate(-1)}
      >
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="m14 5-7 7 7 7" />
        </svg>
      </button>
      <button
        className="hero__arrow hero__arrow--next"
        type="button"
        aria-label="Next photograph"
        disabled={!canNavigate}
        onClick={() => navigate(1)}
      >
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="m10 5 7 7-7 7" />
        </svg>
      </button>
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {preview.title}, photograph {index + 1} of {works.length}
      </p>
    </div>
  )
}
