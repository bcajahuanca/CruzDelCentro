import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

interface TopbarProps {
  abrirSidebar: () => void
}

function Topbar({
  abrirSidebar
}: TopbarProps) {

  const navigate = useNavigate()
  const { logout } = useAuth()

  const usuario = localStorage.getItem('usuario')
  const rol = localStorage.getItem('rol')

  const cerrarSesion = () => {

    logout()

    navigate(
      '/login',
      {
        replace: true
      }
    )
  }

  return (
    <header className="topbar">

      <button
        type="button"
        className="menu-mobile-button"
        onClick={abrirSidebar}
      >
        ☰
      </button>

      <div className="topbar-user-info">

        <span className="topbar-user">
          {usuario}
        </span>

        <span className="topbar-role">
          {rol}
        </span>

      </div>

      <button
        type="button"
        className="logout-button"
        onClick={cerrarSesion}
      >
        Cerrar sesión
      </button>

    </header>
  )
}

export default Topbar