import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Home from './pages/Home';
import Contact from './pages/Contact';
import SignUp from './pages/SignUp';

const PlaceholderPage = ({ title }) => (
  <div className="flex min-h-[60vh] items-center justify-center bg-gym-dark px-4 text-center">
    <div>
      <h1 className="text-4xl font-bold uppercase text-gym-orange">{title}</h1>
      <p className="mt-2 text-sm text-gym-gray">Ready for component implementation.</p>
    </div>
  </div>
);

function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-gym-dark text-gym-white">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<PlaceholderPage title="About Golden Gym" />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/signup" element={<SignUp />} />
        </Route>

        <Route
          path="/admin"
          element={<PlaceholderPage title="Golden Gym Admin Dashboard" />}
        />
      </Routes>
    </BrowserRouter>
  );
}