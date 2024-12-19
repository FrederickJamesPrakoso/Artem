'use client';
import Navbar from './NavBar';
import AdminSidebar from './SideBar';
import { useSession } from 'next-auth/react';

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { data: session } = useSession();

  return (
    <>
      <Navbar />
      {session?.admin ? (
        <div className="flex">
          <AdminSidebar />
          <main className='grow'>{children}</main>
        </div>
      ) : (
        <main>{children}</main>
      )}
    </>
  );
}
