import { Outlet } from 'react-router'
import { useAuth } from '../context/AuthContext'
import NotAllowedPage from '../pages/NotAllowedPage'

export default function RoleRoute({ roles }) {
  const { user } = useAuth()

  if (!user || !roles.includes(user.role)) {
    return <NotAllowedPage />
  }

  return <Outlet />
}
