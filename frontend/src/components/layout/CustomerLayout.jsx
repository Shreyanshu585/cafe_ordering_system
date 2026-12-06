import { Outlet, useLocation } from 'react-router-dom'
import Footer from './Footer'
import Navbar from './Navbar'

export default function CustomerLayout() {
  const { pathname } = useLocation()
  return (
    <div className="flex min-h-dvh flex-col pb-16 md:pb-0">
      <Navbar />
      <main key={pathname} className="page-enter flex-1"><Outlet /></main>
      <Footer />
    </div>
  )
}
