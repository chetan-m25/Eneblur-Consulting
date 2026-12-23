import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import SmoothScroll from "./components/layout/SmoothScroll";
import CustomCursor from "./components/layout/CustomCursor";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Home from "./pages/Home";
import Process from "./pages/Process";
import Projects from "./pages/Projects";
import Services from "./pages/Services";
import { Route, Routes } from "react-router-dom";

function App() {
  return (
    <div className="min-h-screen w-full bg-[#10152b]">
      <SmoothScroll />
      <CustomCursor />
      <Navbar />
      <main className="min-h-[calc(100svh-7rem)]">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/process" element={<Process />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App
