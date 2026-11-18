import { photographer } from "../data/works"

export default function Footer() {
  return (
    <footer className="site-footer">
      <p>
        {photographer.name}
        <span className="site-footer__hangul"> {photographer.hangul}</span>
      </p>
      <p className="site-footer__links">
        <a href={`mailto:${photographer.email}`}>{photographer.email}</a>
        <a href={photographer.instagram} target="_blank" rel="noreferrer">
          {photographer.instagramHandle}
        </a>
      </p>
    </footer>
  )
}
