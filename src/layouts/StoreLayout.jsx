import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BottomNav from '../components/BottomNav';
import ToastStack from '../components/ToastStack';
import AnnouncementBar from '../components/AnnouncementBar';

const StoreLayout = () => {
  return (
    <div className="min-h-screen pb-16 md:pb-0">
      <AnnouncementBar />
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
      <BottomNav />
      <ToastStack />
    </div>
  );
};

export default StoreLayout;
