import { photographer } from "../data/works"

export default function Home({
  works,
  categories,
  filter,
  onFilter,
  hovered,
  onHover,
  onOpen,
}) {
  const preview = hovered || works[0]

  return (
    <section className="home">
      <div className="hero">
        <img
          className="hero__image"
          src={preview.cover}
          alt=""
          key={preview.id}
        />
        <div className="hero__veil" />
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
      </div>

      <div className="index">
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
      </div>
    </section>
  )
}
