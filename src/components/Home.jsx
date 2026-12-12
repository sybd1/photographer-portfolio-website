import { photographer } from "../data/works"
import HeroCarousel from "./HeroCarousel"

export default function Home({
  works,
  categories,
  filter,
  onFilter,
  hovered,
  onHover,
  onOpen,
}) {
  return (
    <section className="home">
      <HeroCarousel works={works} selected={hovered} onChange={onHover}>
        <div className="hero__overlay">
          <div className="hero__copy">
            <p className="eyebrow">Independent photographer</p>
            <h1>
              {photographer.name}
              <span>{photographer.hangul}</span>
            </h1>
            <p className="hero__lede">
              Fashion week street portraits.
              <br />
              London · Milan · Paris · Seoul
            </p>
          </div>

          <aside className="index" aria-label="Selected work">
            <div className="index__meta">
              <p>Selected work</p>
              <div className="filters" role="tablist" aria-label="Filter series">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={filter === cat}
                    className={filter === cat ? "is-active" : ""}
                    onClick={() => onFilter(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <ul className="index__list">
              {works.map((work, i) => (
                <li key={work.id}>
                  <button
                    type="button"
                    className={`index__row ${hovered?.id === work.id ? "is-hot" : ""}`}
                    onMouseEnter={() => onHover(work)}
                    onFocus={() => onHover(work)}
                    onClick={() => onOpen(work)}
                    data-cursor="VIEW"
                  >
                    <span className="index__num">{String(i + 1).padStart(2, "0")}</span>
                    <span className="index__title">{work.title}</span>
                    <span className="index__cat">{work.category}</span>
                    <span className="index__year">{work.year}</span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </HeroCarousel>
    </section>
  )
}
