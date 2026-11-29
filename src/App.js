import { useCallback, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Preloader from './components/Preloader/Preloader';
import Nav from './components/Nav/Nav';
import Home from './pages/Home/Home';
import NotFound from './pages/NotFound/NotFound';

export default function App() {
  const [ready, setReady] = useState(false);
  const handleDone = useCallback(() => setReady(true), []);

  return (
    <>
      {!ready && <Preloader onDone={handleDone} />}
      <Nav />
      <Routes>
        <Route path="/" element={<Home ready={ready} />} />
        {/* About, Projects, Categories, Contact, CV, FAQ and Thank you are added here next. */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
