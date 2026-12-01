import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BottomNav from '../components/BottomNav';
import ToastStack from '../components/ToastStack';
import useSocket from '../hooks/useSocket';

const StoreLayout = () => {
  useSocket();
  return (
    <div className="min-h-screen pb-16 md:pb-0">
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
