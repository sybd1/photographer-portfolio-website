import { useEffect, useMemo, useState } from "react"
import { categories, works } from "./data/works"
import Loader from "./components/Loader"
import Cursor from "./components/Cursor"
import Nav from "./components/Nav"
import Home from "./components/Home"
import Project from "./components/Project"
import About from "./components/About"
import Contact from "./components/Contact"
import Footer from "./components/Footer"

export default function App() {
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false)
  const [page, setPage] = useState("home")
  const [activeId, setActiveId] = useState(null)
  const [filter, setFilter] = useState("All")
  const [hovered, setHovered] = useState(works[0])
  const [cursor, setCursor] = useState({ x: 0, y: 0, label: "", visible: false })

  const filtered = useMemo(
    () => (filter === "All" ? works : works.filter((w) => w.category === filter)),
    [filter],
  )

  useEffect(() => {
    setHovered(filtered[0] || works[0])
  }, [filtered])

  const activeWork = works.find((w) => w.id === activeId)

  useEffect(() => {
    let frame
    const start = performance.now()
    const duration = 1100

    function tick(now) {
      const t = Math.min(1, (now - start) / duration)
      setProgress(Math.round(t * 100))
      if (t < 1) frame = requestAnimationFrame(tick)
      else setTimeout(() => setReady(true), 220)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    function move(e) {
      const label = e.target.closest("[data-cursor]")?.getAttribute("data-cursor") || ""
      setCursor({
        x: e.clientX,
        y: e.clientY,
        label,
        visible: true,
      })
    }
    function leave() {
      setCursor((c) => ({ ...c, visible: false }))
    }
    window.addEventListener("pointermove", move)
    document.documentElement.addEventListener("mouseleave", leave)
    return () => {
      window.removeEventListener("pointermove", move)
      document.documentElement.removeEventListener("mouseleave", leave)
    }
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" })
  }, [page, activeId])

  function openWork(work) {
    setActiveId(work.id)
    setPage("project")
  }

  function nextWork() {
    const i = works.findIndex((w) => w.id === activeId)
    const next = works[(i + 1) % works.length]
    setActiveId(next.id)
  }

  return (
    <div className={`app ${ready ? "is-ready" : ""}`}>
      <Loader progress={progress} done={ready} />
      <Cursor {...cursor} />
      <Nav
        page={page}
        light={page === "home"}
        onNavigate={(next) => {
          setPage(next)
          if (next !== "project") setActiveId(null)
        }}
      />
      <main>
        {page === "home" && (
          <Home
            works={filtered}
            categories={categories}
            filter={filter}
            onFilter={setFilter}
            hovered={hovered}
            onHover={setHovered}
            onOpen={openWork}
          />
        )}
        {page === "project" && (
          <Project
            work={activeWork}
            onBack={() => setPage("home")}
            onNext={nextWork}
          />
        )}
        {page === "about" && <About />}
        {page === "contact" && <Contact />}
      </main>
      <Footer />
    </div>
  )
}
