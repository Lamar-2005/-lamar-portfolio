import { lazy, Suspense, useCallback, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Preloader from './components/Preloader/Preloader';
import Nav from './components/Nav/Nav';
import PageTransition from './components/PageTransition/PageTransition';
import FilmGrain from './components/fx/FilmGrain';
import Viewfinder from './components/fx/Viewfinder';
import Home from './pages/Home/Home';
import NotFound from './pages/NotFound/NotFound';
import Contact from './pages/Contact/Contact';
import FAQ from './pages/FAQ/FAQ';
import About from './pages/About/About';
import Project from './pages/Project/Project';
import Projects from './pages/Projects/Projects';
import Categories from './pages/Categories/Categories';
import CV from './pages/CV/CV';
// the 3D cinema brings three.js with it, so it only loads when someone walks in
const Cinema = lazy(() => import('./pages/Cinema/Cinema'));

export default function App() {
  const [ready, setReady] = useState(false);
  const handleDone = useCallback(() => setReady(true), []);

  return (
    <>
      {!ready && <Preloader onDone={handleDone} />}
      <Nav />
      <PageTransition />
      <FilmGrain />
      <Viewfinder />
      <Routes>
        <Route path="/" element={<Home ready={ready} />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/about" element={<About />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/categories/:slug" element={<Categories />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:slug" element={<Project />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/cv" element={<CV />} />
        <Route
          path="/cinema"
          element={
            <Suspense fallback={<div className="cin-loading">Dimming the lights…</div>}>
              <Cinema />
            </Suspense>
          }
        />
        {/* Thank you is added here next. */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
