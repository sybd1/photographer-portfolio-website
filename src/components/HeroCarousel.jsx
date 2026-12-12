import { useCallback, useEffect, useMemo, useRef, useState } from "react"

export default function HeroCarousel({
  works,
  selected,
  selectedPhotoIndex = 0,
  onChange,
  children,
}) {
  const heroRef = useRef(null)
  const frameRef = useRef(null)
  const gestureRef = useRef(null)
  const transitionRef = useRef(null)
  const [motion, setMotion] = useState(null)

  const allSlides = useMemo(
    () =>
      works.flatMap((work) =>
        work.images.map((src, photoIndex) => ({
          id: `${work.id}:${photoIndex}`,
          src,
          work,
          photoIndex,
        })),
      ),
    [works],
  )

  const matchedIndex = allSlides.findIndex(
    (slide) => slide.work.id === selected?.id && slide.photoIndex === selectedPhotoIndex,
  )
  const fallbackIndex = allSlides.findIndex((slide) => slide.work.id === selected?.id)
  const index = Math.max(0, matchedIndex !== -1 ? matchedIndex : fallbackIndex)
  const preview = allSlides[index]
  const selectionKey = `${allSlides.length}:${preview?.id}`
  const currentMotion = motion?.source === selectionKey ? motion : null
  const canNavigate = allSlides.length > 1

  const finishTransition = useCallback(() => {
    const pending = transitionRef.current
    if (!pending || pending.source !== selectionKey) return

    transitionRef.current = null
    setMotion(null)
    if (pending.slide) onChange(pending.slide.work, pending.slide.photoIndex)
  }, [selectionKey, onChange])

  const navigate = useCallback((step) => {
    if (!canNavigate || gestureRef.current || transitionRef.current?.source === selectionKey) return

    const slide = step ? allSlides[(index + step + allSlides.length) % allSlides.length] : null
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMotion(null)
      if (slide) onChange(slide.work, slide.photoIndex)
      return
    }

    transitionRef.current = { source: selectionKey, slide }
    setMotion({
      source: selectionKey,
      offset: -step * (frameRef.current?.clientWidth || heroRef.current.clientWidth),
      settling: true,
    })
  }, [allSlides, canNavigate, index, onChange, selectionKey])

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

    const frameWidth = frameRef.current?.clientWidth || event.currentTarget.clientWidth
    setMotion({
      source: selectionKey,
      offset: Math.max(-frameWidth, Math.min(frameWidth, x)),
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

    const frameWidth = frameRef.current?.clientWidth || event.currentTarget.clientWidth
    const distance = event.clientX - gesture.x
    const threshold = Math.max(40, Math.min(100, frameWidth * 0.14))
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
    >
      <div
        className="hero__stage"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={releasePointer}
        onPointerCancel={(event) => releasePointer(event, true)}
        onLostPointerCapture={(event) => releasePointer(event, true)}
      >
        <div ref={frameRef} className="hero__frame">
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
              const slide = allSlides[(index + position + allSlides.length) % allSlides.length]
              return (
                <img
                  key={`${position}:${slide.id}`}
                  className="hero__image"
                  src={slide.src}
                  alt={
                    position === 0
                      ? `${slide.work.title} photograph ${slide.photoIndex + 1} of ${slide.work.images.length}`
                      : ""
                  }
                  aria-hidden={position !== 0}
                  draggable={false}
                  decoding="async"
                  fetchPriority={position === 0 ? "high" : "low"}
                  style={{ transform: `translateX(${position * 100}%)` }}
                />
              )
            })}
          </div>
        </div>

        <div className="hero__arrows">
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
        </div>
      </div>

      {children}

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {preview.work.title}, photograph {preview.photoIndex + 1} of {preview.work.images.length} ({index + 1} of {allSlides.length})
      </p>
    </div>
  )
}
