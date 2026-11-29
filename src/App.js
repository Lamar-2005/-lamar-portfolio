import { useCallback, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Preloader from './components/Preloader/Preloader';
import Nav from './components/Nav/Nav';
import PageTransition from './components/PageTransition/PageTransition';
import Home from './pages/Home/Home';
import NotFound from './pages/NotFound/NotFound';
import Contact from './pages/Contact/Contact';
import FAQ from './pages/FAQ/FAQ';

export default function App() {
  const [ready, setReady] = useState(false);
  const handleDone = useCallback(() => setReady(true), []);

  return (
    <>
      {!ready && <Preloader onDone={handleDone} />}
      <Nav />
      <PageTransition />
      <Routes>
        <Route path="/" element={<Home ready={ready} />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/faq" element={<FAQ />} />
        {/* About, Projects, Categories, CV and Thank you are added here next. */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
