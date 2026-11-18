import { photographer } from "../data/works"

export default function Nav({ page, onNavigate, light }) {
  return (
    <header className={`nav ${light ? "nav--light" : ""}`}>
      <button className="nav__brand" type="button" onClick={() => onNavigate("home")}>
        <span className="nav__name">{photographer.name}</span>
        <span className="nav__hangul">{photographer.hangul}</span>
      </button>
      <nav className="nav__links" aria-label="Primary">
        <button
          className={page === "home" ? "is-active" : ""}
          type="button"
          onClick={() => onNavigate("home")}
        >
          Index
        </button>
        <button
          className={page === "about" ? "is-active" : ""}
          type="button"
          onClick={() => onNavigate("about")}
        >
          Profile
        </button>
        <button
          className={`nav__cta ${page === "contact" ? "is-active" : ""}`}
          type="button"
          onClick={() => onNavigate("contact")}
        >
          Contact
        </button>
      </nav>
    </header>
  )
}
