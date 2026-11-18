export default function Cursor({ x, y, label, visible }) {
  return (
    <div
      className={`cursor ${visible ? "cursor--on" : ""} ${label ? "cursor--label" : ""}`}
      style={{ transform: `translate(${x}px, ${y}px)` }}
    >
      <span className="cursor__dot" />
      {label ? <span className="cursor__text">{label}</span> : null}
    </div>
  )
}
