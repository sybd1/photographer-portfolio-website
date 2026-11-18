import { useState } from "react"
import { photographer } from "../data/works"

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" })
  const [sent, setSent] = useState(false)
  const [error, setError] = useState("")

  function update(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  function submit(e) {
    e.preventDefault()
    if (!form.name.trim() || !form.email.includes("@") || form.message.trim().length < 8) {
      setError("Enter a name, a valid email, and a message of at least 8 characters.")
      return
    }
    setError("")
    setSent(true)
  }

  if (sent) {
    return (
      <section className="contact">
        <p className="eyebrow">Contact</p>
        <h1>Received.</h1>
        <p>
          This form stays in the browser. Email{" "}
          <a href={`mailto:${photographer.email}`}>{photographer.email}</a>{" "}
          or write on Instagram{" "}
          <a href={photographer.instagram} target="_blank" rel="noreferrer">
            {photographer.instagramHandle}
          </a>
          .
        </p>
      </section>
    )
  }

  return (
    <section className="contact">
      <p className="eyebrow">Contact</p>
      <h1>Start a conversation.</h1>
      <ul className="contact__links">
        <li>
          <a href={`mailto:${photographer.email}`}>{photographer.email}</a>
        </li>
        <li>
          <a href={photographer.instagram} target="_blank" rel="noreferrer">
            Instagram {photographer.instagramHandle}
          </a>
        </li>
      </ul>
      <form className="form" onSubmit={submit} noValidate>
        <label>
          Name
          <input name="name" value={form.name} onChange={update} autoComplete="name" />
        </label>
        <label>
          Email
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={update}
            autoComplete="email"
          />
        </label>
        <label>
          Message
          <textarea name="message" rows="5" value={form.message} onChange={update} />
        </label>
        {error ? <p className="form__error">{error}</p> : null}
        <button type="submit">Send</button>
      </form>
    </section>
  )
}
