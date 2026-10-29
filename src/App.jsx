// src/App.jsx
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Header from './components/Header';
import Hero from './components/Hero';
import Profiles from './components/Profiles';
import Services from './components/Services';
import Footer from './components/Footer';
import BookingForm from './components/BookingForm';
import RegisterGirl from './pages/RegisterGirl';
import GirlProfile from './pages/GirlProfile';
import ServiceGirls from './pages/ServiceGirls';
import GirlAuth from './pages/GirlAuth';
import AdminPanel from './pages/AdminPanel';
import AgeVerification from './components/AgeVerification';
import MyProfile from './pages/MyProfile';
import GirlSettings from './pages/GirlSettings';
function App() {
  return (
    <BrowserRouter>
      <div className="app-wrapper">
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<Hero />} />
            <Route path="/profiles" element={<Profiles />} />
            <Route path="/services" element={<Services />} />
            <Route path="/booking" element={<BookingForm />} />
            <Route path="/join" element={<RegisterGirl />} />
            <Route path="/girl/:id" element={<GirlProfile />} />
            <Route path="/service/:slug" element={<ServiceGirls />} />
            <Route path="/girl-auth" element={<GirlAuth />} />
            <Route path="/my-profile" element={<MyProfile />} />
            <Route path="/settings" element={<GirlSettings />} />
            <Route path="/admin" element={<AdminPanel />} />
            <Route path="/ageverification" element={<AgeVerification />} />
            <Route path="*" element={<Hero />} />
          </Routes>
        </main>
        <Footer />
        <BookingForm />
      </div>
    </BrowserRouter>
  );
}

export default App;
