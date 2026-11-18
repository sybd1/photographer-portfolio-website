import { photographer, works } from "../data/works"

export default function About() {
  return (
    <section className="about">
      <p className="eyebrow">Profile</p>
      <h1>Street first. Then the face.</h1>
      <p className="about__bio">{photographer.bio}</p>
      <dl className="about__facts">
        <div>
          <dt>Based</dt>
          <dd>{photographer.based}</dd>
        </div>
        <div>
          <dt>Practice</dt>
          <dd>Fashion week · Street portrait</dd>
        </div>
        <div>
          <dt>Selected series</dt>
          <dd>{works.length} published</dd>
        </div>
      </dl>
      <p className="about__contact">
        <a href={`mailto:${photographer.email}`}>{photographer.email}</a>
        <a href={photographer.instagram} target="_blank" rel="noreferrer">
          {photographer.instagramHandle}
        </a>
      </p>
    </section>
  )
}
