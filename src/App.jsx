import { lazy, Suspense, useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import SmoothScroll from "./components/layout/SmoothScroll";
import CustomCursor from "./components/layout/CustomCursor";
import Home from "./pages/Home";

// Lazy-load secondary routes so "/" loads only Homepage code on first paint
const loadAbout = () => import("./pages/About");
const loadContact = () => import("./pages/Contact");
const About = lazy(loadAbout);
const Contact = lazy(loadContact);
const Process = lazy(() => import("./pages/Process"));
const Projects = lazy(() => import("./pages/Projects"));
const Services = lazy(() => import("./pages/Services"));

function App() {
  // Prefetch main secondary routes on idle so internal navigation is instant with zero blank flash
  useEffect(() => {
    const prefetch = () => {
      loadAbout();
      loadContact();
    };
    let idleId = null;
    let timerId = null;
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(prefetch, { timeout: 2500 });
    } else {
      timerId = window.setTimeout(prefetch, 1500);
    }
    return () => {
      if (idleId !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, []);
  return (
    <div className="min-h-screen w-full bg-[#060917]">
      <SmoothScroll />
      <CustomCursor />
      <Navbar />
      <main className="min-h-[calc(100svh-7rem)]">
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/process" element={<Process />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

export default App;
