'use client'

import { useSession } from 'next-auth/react';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { ComponentType } from 'react';

// The type for the props of the wrapped component
export interface WithSessionProps {
  // You can add any custom props your wrapped component needs
}

const withSession = <P extends object>(WrappedComponent: ComponentType<P>) => {
  const Wrapper: React.FC<P> = (props) => {
    const { data: session, status } = useSession();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
      if (status === 'loading') return; // Don't redirect if the session is still loading
      if (!session) {
        // Redirect to login page if no session is found
        router.push('/login');
      }
      if (session && pathname.startsWith('/admin')) {
        if(session.user){
          router.push('/home');
        }
      }
    }, [session, status, router]);

    // If the session is still loading or not available, return null or a loading state
    if (status === 'loading' || !session) {
      return <div className="flex justify-center items-center min-h-screen">
      <div className="loader ease-linear rounded-full border-8 border-t-8 border-gray-200 h-32 w-32"></div>
    </div> // You can customize this with a spinner or placeholder
    }

    // Return the wrapped component with all its props
    return <WrappedComponent {...props} />;
  };

  return Wrapper;
};

export default withSession;
