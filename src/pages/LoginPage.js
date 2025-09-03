import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../services/api";
import "../styles/LoginPage.css";

export default function LoginPage({ setUser }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const navigate = useNavigate();

  // Verificar si las imágenes existen
  useEffect(() => {
    const checkImage = (url) => {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(true);
        img.onerror = () => resolve(false);
        img.src = url;
      });
    };

    // Verificar si la imagen webp existe, si no, usar png directamente
    const verifyImage = async () => {
      const webpExists = await checkImage("/images/cfe.webp");
      if (!webpExists) {
        setImgError(true);
      }
    };

    verifyImage();
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      setMessage("Por favor ingresa usuario y contraseña");
      return;
    }

    setIsLoading(true);
    try {
      const response = await login(username, password);
      
      if (response.data.success) {
        setUser(username);
        localStorage.setItem("user", JSON.stringify(username));
        navigate("/home");
      } else {
        setMessage(response.data.message || "Usuario o contraseña incorrectos");
      }
    } catch (error) {
      setMessage("Error al conectar con el servidor");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-wrapper">
        {/* Sección de la imagen */}
        <div className="login-image-section">
          {!imgLoaded && <div className="spinner">Cargando imagen...</div>}

          <img 
            src={imgError ? "/images/cfe.png" : "/images/cfe.webp"} 
            alt="CFE Logo" 
            className={`login-image ${imgLoaded ? "visible" : "hidden"}`}
            loading="lazy"
            onLoad={() => setImgLoaded(true)}
            onError={(e) => {
              // Si hay error, intentar cargar el fallback PNG
              if (!imgError) {
                e.target.src = "/images/cfe.png";
                setImgError(true);
              } else {
                // Si ambos fallan, mostrar mensaje
                setMessage("No se pudo cargar el logo");
              }
            }}
          />
        </div>

        {/* Sección del formulario */}
        <div className="login-form-section">
          <h2 className="login-title">Iniciar Sesión</h2>

          <form onSubmit={handleLogin} className="login-form">
            <div className="form-group">
              <label className="form-label">Usuario</label>
              <input 
                type="text" 
                placeholder="Ingresa tu usuario" 
                value={username} 
                onChange={e => setUsername(e.target.value)} 
                required 
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Contraseña</label>
              <input 
                type="password" 
                placeholder="Ingresa tu contraseña" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                required 
                className="form-input"
              />
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className="login-button"
            >
              {isLoading ? "Iniciando sesión..." : "Iniciar Sesión"}
            </button>
            
            {message && (
              <div className="error-message">
                {message}
              </div>
            )}
          </form>

          <div className="help-section">
            ¿Necesitas ayuda? Contacta al administrador del sistema.
          </div>
        </div>
      </div>
    </div>
  );
}