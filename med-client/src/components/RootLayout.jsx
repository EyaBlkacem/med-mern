import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import NotificationToast from './NotificationToast';

export default function RootLayout() {
  return (
    <>
      <Navbar />
      <NotificationToast />
      <main><Outlet /></main>
    </>
  );
}