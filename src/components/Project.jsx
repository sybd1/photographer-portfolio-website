export default function Project({ work, onBack, onNext }) {
  if (!work) return null

  return (
    <article className="project">
      <button className="back" type="button" onClick={onBack}>
        ← Index
      </button>
      <header className="project__head">
        <p className="eyebrow">
          {work.category} · {work.location} · {work.year}
        </p>
        <h1>{work.title}</h1>
        <p className="project__note">{work.note}</p>
      </header>
      <div className="project__gallery">
        {work.images.map((src) => (
          <figure key={src}>
            <img src={src} alt={`${work.title} photograph`} />
          </figure>
        ))}
      </div>
      <button className="next-series" type="button" onClick={onNext} data-cursor="NEXT">
        Next series →
      </button>
    </article>
  )
}
