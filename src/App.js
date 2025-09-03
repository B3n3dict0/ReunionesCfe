import { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";
import OperativaPage from "./pages/OperativaPage";

import DirectivaPage from "./pages/DirectivaPage";

function App() {
  const [user, setUser] = useState(null); // null = no logueado

  return (
    <Router>
      <Routes>
        {/* Ruta pública: login */}
        <Route path="/" element={<LoginPage setUser={setUser} />} />

        {/* Rutas privadas */}
        <Route
          path="/home"
          element={user ? <HomePage /> : <Navigate to="/" />}
        />
        <Route
          path="/operativa"
          element={user ? <OperativaPage /> : <Navigate to="/" />}
        />
        <Route
          path="/directiva"
          element={user ? <DirectivaPage /> : <Navigate to="/" />}
        />
      </Routes>
    </Router>
  );
}

export default App;
