import React from 'react'
import Footer from '../components/Footer';

const PageLayout = ({
    children,
  }: Readonly<{
    children: React.ReactNode;
  }>) => {
  return (
      <>
        <>{children}</>
        <Footer/>
      </>
  )
}

export default PageLayout