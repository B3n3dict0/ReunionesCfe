import React, { useState, useEffect } from "react";
import { saveAs } from "file-saver";
import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
import "./AcuerdoOperativo.css";

const AcuerdoOperativo = ({ onClose, onSaveAgreements }) => {
  const [acuerdos, setAcuerdos] = useState([
    {
      numero: 1,
      unidad: "",
      acuerdo: "",
      unidadParada: "No",
      fechaLimite: "",
      pendiente: "Sí",
      responsable: "",
      avance: "0"
    }
  ]);
  
  const [fecha, setFecha] = useState("");
  const [unidades] = useState(["Unidad 1", "Unidad 2", "Unidad 3", "Unidad 4", "Unidad 5"]);
  const [responsables] = useState([
    "Ing. Sergio Rafael Gonzalez López",
    "Ing. Carlos Manuel Gutierrez Cardozo", 
    "Ing. Héctor Javier Durán Novelo",
    "Ing. Francisco Jose Lara Moreno",
    "Ing. Keith Andrés Carama Loría"
  ]);

  // Mostrar fecha actual
  useEffect(() => {
    const hoy = new Date();
    setFecha(
      hoy.toLocaleDateString("es-ES", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    );
  }, []);

  const handleInputChange = (index, field, value) => {
    const updatedAcuerdos = [...acuerdos];
    updatedAcuerdos[index][field] = value;
    setAcuerdos(updatedAcuerdos);
  };

  const agregarFila = () => {
    setAcuerdos([
      ...acuerdos,
      {
        numero: acuerdos.length + 1,
        unidad: "",
        acuerdo: "",
        unidadParada: "No",
        fechaLimite: "",
        pendiente: "Sí",
        responsable: "",
        avance: "0"
      }
    ]);
  };

  const eliminarFila = (index) => {
    if (acuerdos.length <= 1) return;
    
    const updatedAcuerdos = acuerdos.filter((_, i) => i !== index);
    // Renumerar los acuerdos
    const renumberedAcuerdos = updatedAcuerdos.map((acuerdo, idx) => ({
      ...acuerdo,
      numero: idx + 1
    }));
    
    setAcuerdos(renumberedAcuerdos);
  };

  const validarFecha = (fecha) => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fechaSeleccionada = new Date(fecha);
    return fechaSeleccionada >= hoy;
  };

  const guardarAcuerdos = () => {
    // Validar que todos los campos obligatorios estén completos
    const acuerdosValidos = acuerdos.every(acuerdo => 
      acuerdo.unidad && acuerdo.acuerdo && acuerdo.responsable
    );
    
    if (!acuerdosValidos) {
      alert("Por favor, complete todos los campos obligatorios en todas las filas.");
      return;
    }
    
    // Validar fechas
    const fechasValidas = acuerdos.every(acuerdo => 
      !acuerdo.fechaLimite || validarFecha(acuerdo.fechaLimite)
    );
    
    if (!fechasValidas) {
      alert("Por favor, ingrese fechas válidas (hoy o en el futuro).");
      return;
    }
    
    if (onSaveAgreements) {
      onSaveAgreements(acuerdos);
    }
    
    alert("Acuerdos guardados correctamente.");
  };

  const generarWord = async () => {
    try {
      // Primero validamos los acuerdos
      const acuerdosValidos = acuerdos.every(acuerdo => 
        acuerdo.unidad && acuerdo.acuerdo && acuerdo.responsable
      );
      
      if (!acuerdosValidos) {
        alert("Por favor, complete todos los campos obligatorios antes de generar el documento.");
        return;
      }
      
      const response = await fetch("/AcuerdoOperativo.docx");
      const arrayBuffer = await response.arrayBuffer();
      const zip = new PizZip(arrayBuffer);
      const doc = new Docxtemplater(zip, { paragraphLoop: true, linebreaks: true });

      doc.setData({
        fecha: fecha,
        acuerdos: acuerdos.map(acuerdo => ({
          ...acuerdo,
          fechaLimite: acuerdo.fechaLimite ? new Date(acuerdo.fechaLimite).toLocaleDateString('es-ES') : "No definida"
        }))
      });

      doc.render();

      const blob = doc.getZip().generate({ type: "blob" });
      saveAs(blob, "MatrizDeAcuerdos.docx");
    } catch (error) {
      console.error("Error generando Word:", error);
      alert("Error al generar el documento. Asegúrese de que la plantilla existe.");
    }
  };

  const handleGuardarYSalir = () => {
    guardarAcuerdos();
    generarWord();
  };

  return (
    <div className="acuerdo-operativo-container">
      <header className="acuerdo-header">
        <h1>MATRIZ DE ACUERDOS</h1>
        <p className="fecha">{fecha}</p>
      </header>

      <div className="controles-principales">
        <button onClick={onClose} className="btn-cerrar">
          Cerrar Matriz
        </button>
        <button onClick={guardarAcuerdos} className="btn-guardar">
          Guardar Acuerdo
        </button>
        <button onClick={handleGuardarYSalir} className="btn-descargar">
          Guardar y Descargar Word
        </button>
      </div>

      <div className="tabla-container">
        <table className="tabla-acuerdos">
          <thead>
            <tr>
              <th>No.</th>
              <th>Unidad</th>
              <th>Acuerdo</th>
              <th>Unidad Parada</th>
              <th>Fecha Límite</th>
              <th>Pendiente</th>
              <th>Responsable</th>
              <th>% Avance</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {acuerdos.map((acuerdo, index) => (
              <tr key={index}>
                <td>{acuerdo.numero}</td>
                
                <td>
                  <select
                    value={acuerdo.unidad}
                    onChange={(e) => handleInputChange(index, "unidad", e.target.value)}
                    required
                  >
                    <option value="">Seleccionar</option>
                    {unidades.map((unidad, i) => (
                      <option key={i} value={unidad}>{unidad}</option>
                    ))}
                  </select>
                </td>
                
                <td>
                  <textarea
                    value={acuerdo.acuerdo}
                    onChange={(e) => handleInputChange(index, "acuerdo", e.target.value)}
                    placeholder="Describa el acuerdo..."
                    required
                  />
                </td>
                
                <td>
                  <select
                    value={acuerdo.unidadParada}
                    onChange={(e) => handleInputChange(index, "unidadParada", e.target.value)}
                  >
                    <option value="Sí">Sí</option>
                    <option value="No">No</option>
                  </select>
                </td>
                
                <td>
                  <input
                    type="date"
                    value={acuerdo.fechaLimite}
                    onChange={(e) => handleInputChange(index, "fechaLimite", e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </td>
                
                <td>
                  <select
                    value={acuerdo.pendiente}
                    onChange={(e) => handleInputChange(index, "pendiente", e.target.value)}
                  >
                    <option value="Sí">Sí</option>
                    <option value="No">No</option>
                  </select>
                </td>
                
                <td>
                  <select
                    value={acuerdo.responsable}
                    onChange={(e) => handleInputChange(index, "responsable", e.target.value)}
                    required
                  >
                    <option value="">Seleccionar</option>
                    {responsables.map((responsable, i) => (
                      <option key={i} value={responsable}>{responsable}</option>
                    ))}
                  </select>
                </td>
                
                <td>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={acuerdo.avance}
                    onChange={(e) => handleInputChange(index, "avance", e.target.value)}
                  />%
                </td>
                
                <td>
                  <button 
                    onClick={() => eliminarFila(index)}
                    className="btn-eliminar-fila"
                    disabled={acuerdos.length <= 1}
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        <button onClick={agregarFila} className="btn-agregar-fila">
          + Agregar otra fila
        </button>
      </div>
    </div>
  );
};

export default AcuerdoOperativo;