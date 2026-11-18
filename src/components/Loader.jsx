export default function Loader({ progress, done }) {
  const hidden = done || progress >= 100

  return (
    <div className={`loader ${hidden ? "loader--out" : ""}`} aria-hidden={hidden}>
      <p className="loader__count">{progress}%</p>
    </div>
  )
}
