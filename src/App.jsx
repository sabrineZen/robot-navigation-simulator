
import './App.css'
import EasyLevel from "./pages/EasyLevel"
import HardLevel from "./pages/HardLevel"
import MediumLevel from './pages/MediumLevel'
import { HashRouter, Routes, Route } from "react-router-dom"
import Home from "./pages/Home"

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/medium-level" element={<MediumLevel />} />
        <Route path="/hard-level" element={<HardLevel />} />
        <Route path="/easy-level" element={<EasyLevel />} />
      </Routes>
    </HashRouter>
  )
}

export default App
