import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import "../styles/HomePage.css";

function HomePage() {
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) navigate("/");
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="home-container">
      <header className="home-header">
        <div className="header-content">
          <img 
            src="/images/cfe.webp" 
            alt="CFE Logo" 
            className="header-logo"
            onError={(e) => {
              e.target.src = "/images/cfe.png";
            }}
          />
          <h1 className="header-title">Sistema de Minutas CFE</h1>
        </div>
      </header>

      <main className="home-main">
        <div className="welcome-section">
          <h2>Bienvenido al Sistema</h2>
          <p>Selecciona el tipo de minuta que deseas generar</p>
        </div>

        <div className="menu-options">
          <div className="menu-card" onClick={() => navigate("/operativa")}>
            <div className="card-icon">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10h-4v4h-4v-4H7v-4h4V5h4v4h4v4z"/>
              </svg>
            </div>
            <h3>Minuta Reunión Operativa</h3>
            <p>Genera minutas para reuniones de carácter operativo</p>
          </div>

          <div className="menu-card" onClick={() => navigate("/directiva")}>
            <div className="card-icon">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-8 12H9v-2h2v2zm0-4H9V9h2v2zm4 4h-2v-2h2v2zm0-4h-2V9h2v2zm4 4h-2v-2h2v2zm0-4h-2V9h2v2z"/>
              </svg>
            </div>
            <h3>Minuta Reunión Directiva</h3>
            <p>Genera minutas para reuniones de carácter directivo</p>
          </div>
        </div>
      </main>

      <footer className="home-footer">
        <button onClick={handleLogout} className="logout-button">
          Cerrar Sesión
        </button>
        <p className="footer-text">Sistema de Minutas CFE © 2025</p>
      </footer>
    </div>
  );
}

export default HomePage;