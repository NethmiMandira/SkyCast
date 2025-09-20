"use client" // make sure page is client only

import { useEffect, useState } from "react"
import App from "../App.jsx" // <-- add .jsx extension

export default function Page() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  if (!mounted) return null
  return <App />
}
