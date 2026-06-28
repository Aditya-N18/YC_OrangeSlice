import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import { ConvexProvider, ConvexReactClient } from "convex/react"
import App from "./App.jsx"
import "./index.css"

const convexUrl = import.meta.env.VITE_CONVEX_URL

if (!convexUrl) {
  console.warn(
    "VITE_CONVEX_URL is not set. Run `npx convex dev` in another terminal first."
  )
}

const convex = new ConvexReactClient(convexUrl ?? "https://placeholder.convex.cloud")

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ConvexProvider client={convex}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ConvexProvider>
  </StrictMode>
)
