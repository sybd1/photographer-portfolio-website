import { useState } from "react"
import { photographer } from "../data/works"
import HeroCarousel from "./HeroCarousel"

export default function Home({
  works,
  hovered,
  onHover,
  onOpen,
}) {
  const [photoIndex, setPhotoIndex] = useState(0)

  function handleHoverWork(work) {
    if (work.id !== hovered?.id) {
      onHover(work)
      setPhotoIndex(0)
    }
  }

  function handleSlideChange(work, nextPhotoIndex) {
    if (work.id !== hovered?.id) onHover(work)
    setPhotoIndex(nextPhotoIndex)
  }

  return (
    <section className="home">
      <HeroCarousel
        works={works}
        selected={hovered}
        selectedPhotoIndex={photoIndex}
        onChange={handleSlideChange}
      >
        <div className="hero__copy">
          <p className="eyebrow">Independent photographer</p>
          <h1>
            {photographer.name}
            <span>{photographer.hangul}</span>
          </h1>
          <p className="hero__lede">
            Fashion week street portraits · London · Milan · Paris · Seoul
          </p>
        </div>

        <aside className="index" aria-label="Selected work">
          <ul className="index__list">
            {works.map((work) => (
              <li key={work.id}>
                <button
                  type="button"
                  className={`index__row ${hovered?.id === work.id ? "is-hot" : ""}`}
                  onMouseEnter={() => handleHoverWork(work)}
                  onFocus={() => handleHoverWork(work)}
                  onClick={() => onOpen(work)}
                  data-cursor="VIEW"
                >
                  <span className="index__title">{work.title}</span>
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </HeroCarousel>
    </section>
  )
}
