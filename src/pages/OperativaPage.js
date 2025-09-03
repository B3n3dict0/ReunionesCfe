import React, { useState, useEffect, useCallback, useMemo } from "react";
import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
import { saveAs } from "file-saver";
import "../styles/OperativaPage.css";

// Constantes para valores fijos
const AGENDA_ITEMS = [
  { name: "PRODUCCIÓN", time: 6, key: "produccion" },
  { name: "MANTENIMIENTO", time: 2, key: "mantenimiento" },
  { name: "SEGURIDAD Y AMBIENTAL", time: 3, key: "seguridad" },
  { name: "REVISIÓN DE ACUERDOS ANTERIORES", time: 2, key: "acuerdos", isAgreement: true },
  { name: "CREACIÓN DE ACUERDOS NUEVOS", time: 1, key: "nuevos", isAgreement: true },
  { name: "SUPERINTENDENCIA GENERAL", time: 1, key: "superintendencia" },
];

const INTEGRANTES_OPCIONES = [
  "Ing. Sergio Rafael Gonzalez López - Superintendente General E.F.",
  "Ing. Carlos Manuel Gutierrez Cardozo - Superintendente de Producción E.F.",
  "Ing. Héctor Javier Durán Novelo - Superintendente de Mantenimiento E.F.",
  "Ing. Francisco Jose Lara Moreno - Jefe Depto. Mecánico E.F.",
  "Ing. Keith Andrés Carama Loría - Jefe Depto. Eléctrico",
  "Ing. Jose Ahmed Cazares Baeza - Jefe Depto. Instrumentación y Control",
  "Lic. Henry Manuel Mendez Contreras - Jefe Depto. Programación y Control E.F.",
  "Ing. Reynaldo Ordaz Santiago - Supervisor Civil",
  "Ing. Suemy Reyes García - Jefe Depto. Químico",
  "Joaquín Gustavo Valerio Flores - Jefe Depto. Capacitación y Seguridad E.F.",
  "Nelly del Carmen Martínez Perez - Supervisor Ambiental E.F.",
  "Arq. Elías Delgadillo Vallejo - Supervisor Civil",
  "Ing. Héctor Alejandro Ramos Perez - Supervisor de Operación E.F.",
  "Lic. Alexis Cruz Novelo - Depto. de Programación y Control",
  "Juan Trinidad Osorno Carrillo - Supervisor Eléctrico E.F.",
  "Gilberto Adrián Moo Coral - Supervisor Eléctrico E.F.",
  "Sergio Uscanga Morales - Supervisor de Instrumentación y Control E.F.",
  "Jesus Antonio Aguilar Carrillo - Supervisor de Instrumentación y Control E.F."
];

// Componente para el modal de notas
const NotesModal = ({ isOpen, onClose, currentSection, agenda, onSaveNote, editNote, isEditing }) => {
  const [noteText, setNoteText] = useState(editNote?.text || "");

  useEffect(() => {
    if (isEditing && editNote) {
      setNoteText(editNote.text);
    } else {
      setNoteText("");
    }
  }, [isEditing, editNote, isOpen]);

  const handleSave = () => {
    if (noteText.trim()) {
      onSaveNote(noteText, isEditing ? editNote.index : null);
      setNoteText("");
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal">
      <div className="modal-content">
        <span onClick={onClose} className="close">&times;</span>
        <h2>
          {isEditing ? "Editar" : "Agregar"} nota para {agenda.find((a) => a.key === currentSection)?.name}
        </h2>
        <textarea
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          rows={6}
          placeholder="Escribe tu nota aquí..."
        />
        <div className="modal-buttons">
          <button onClick={handleSave}>{isEditing ? "Actualizar" : "Guardar"}</button>
          <button onClick={onClose}>Cancelar</button>
        </div>
      </div>
    </div>
  );
};

// Componente para el modal de acuerdos
const AcuerdosModal = ({ isOpen, onClose, onSaveAgreement, agreementType, acuerdos, historialAcuerdos }) => {
  const [acuerdo, setAcuerdo] = useState("");
  const [unidadParada, setUnidadParada] = useState("No");
  const [fechaLimite, setFechaLimite] = useState(new Date().toISOString().split('T')[0]);
  const [pendiente, setPendiente] = useState("No");
  const [avance, setAvance] = useState("");

  useEffect(() => {
    // Resetear campos cuando se abre el modal
    if (isOpen) {
      setAcuerdo("");
      setUnidadParada("No");
      setFechaLimite(new Date().toISOString().split('T')[0]);
      setPendiente("No");
      setAvance("");
    }
  }, [isOpen]);

  const handleSave = () => {
    if (acuerdo.trim()) {
      onSaveAgreement({
        acuerdo: acuerdo.trim(),
        unidadParada,
        fechaLimite,
        pendiente,
        avance: avance || "0%",
        fechaCreacion: new Date().toLocaleDateString('es-ES')
      });
      setAcuerdo("");
    }
  };

  const handleDeleteAgreement = (index) => {
    const updatedAcuerdos = acuerdos.filter((_, i) => i !== index);
    onSaveAgreement(updatedAcuerdos, true);
  };

  const handleMarcarComoCumplido = (index) => {
    const updatedAcuerdos = [...acuerdos];
    updatedAcuerdos[index].estado = "Cumplido";
    onSaveAgreement(updatedAcuerdos, true);
  };

  if (!isOpen) return null;

  return (
    <div className="modal">
      <div className="modal-content acuerdos-modal">
        <span onClick={onClose} className="close">&times;</span>
        <h2>Gestión de {agreementType === 'acuerdos' ? 'Acuerdos Anteriores' : 'Nuevos Acuerdos'}</h2>
        
        {agreementType === 'nuevos' && (
          <>
            <div className="form-group">
              <label>Acuerdo:</label>
              <textarea
                value={acuerdo}
                onChange={(e) => setAcuerdo(e.target.value)}
                rows={3}
                placeholder="Describe el acuerdo aquí..."
              />
            </div>
            
            <div className="form-group">
              <label>Unidad parada:</label>
              <select value={unidadParada} onChange={(e) => setUnidadParada(e.target.value)}>
                <option value="No">No</option>
                <option value="Sí">Sí</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>Fecha límite:</label>
              <input 
                type="date" 
                value={fechaLimite} 
                onChange={(e) => setFechaLimite(e.target.value)} 
              />
            </div>
            
            <div className="form-group">
              <label>Pendiente:</label>
              <select value={pendiente} onChange={(e) => setPendiente(e.target.value)}>
                <option value="No">No</option>
                <option value="Sí">Sí</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>Avance (%):</label>
              <input 
                type="text" 
                value={avance} 
                onChange={(e) => setAvance(e.target.value)} 
                placeholder="Ej: 50%"
              />
            </div>
            
            <div className="modal-buttons">
              <button onClick={handleSave}>Agregar Acuerdo</button>
              <button onClick={onClose}>Salir</button>
            </div>
          </>
        )}

        {/* Lista de acuerdos existentes */}
        <div className="acuerdos-list">
          <h3>{agreementType === 'acuerdos' ? 'Historial de Acuerdos' : 'Acuerdos registrados:'}</h3>
          
          {agreementType === 'acuerdos' ? (
            <>
              {historialAcuerdos.length === 0 ? (
                <p>No hay acuerdos en el historial</p>
              ) : (
                <div className="historial-container">
                  {historialAcuerdos.map((acuerdo, index) => (
                    <div key={index} className={`acuerdo-item ${acuerdo.estado === 'Cumplido' ? 'cumplido' : ''}`}>
                      <div className="acuerdo-header">
                        <span className="acuerdo-fecha">{acuerdo.fechaCreacion}</span>
                        {acuerdo.estado === 'Cumplido' && (
                          <span className="estado-cumplido">✓ Cumplido</span>
                        )}
                      </div>
                      <p><strong>Acuerdo:</strong> {acuerdo.acuerdo}</p>
                      <p><strong>Unidad parada:</strong> {acuerdo.unidadParada}</p>
                      <p><strong>Fecha límite:</strong> {acuerdo.fechaLimite}</p>
                      <p><strong>Avance:</strong> {acuerdo.avance}</p>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              {acuerdos.length === 0 ? (
                <p>No hay acuerdos registrados</p>
              ) : (
                acuerdos.map((acuerdo, index) => (
                  <div key={index} className="acuerdo-item">
                    <p><strong>Acuerdo:</strong> {acuerdo.acuerdo}</p>
                    <p><strong>Unidad parada:</strong> {acuerdo.unidadParada}</p>
                    <p><strong>Fecha límite:</strong> {acuerdo.fechaLimite}</p>
                    <p><strong>Pendiente:</strong> {acuerdo.pendiente}</p>
                    <p><strong>Avance:</strong> {acuerdo.avance}</p>
                    <div className="acuerdo-actions">
                      <button 
                        onClick={() => handleMarcarComoCumplido(index)}
                        className="cumplido-button"
                      >
                        Marcar como Cumplido
                      </button>
                      <button 
                        onClick={() => handleDeleteAgreement(index)}
                        className="delete-button"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                ))
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// Componente para el cronómetro
const Timer = ({ time, onStart, onPause, isRunning }) => {
  const formatTime = useCallback((seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }, []);

  return (
    <div className="cronometro">
      <span id="timer">{formatTime(time)}</span>
      <button onClick={onStart} disabled={isRunning}>Comenzar</button>
      <button onClick={onPause} disabled={!isRunning}>Pausar</button>
    </div>
  );
};

// Componente para la sección de integrantes
const IntegrantesSection = ({ integrantes, setIntegrantes }) => {
  const [integranteSel, setIntegranteSel] = useState(INTEGRANTES_OPCIONES[0]);

  const handleAddIntegrante = useCallback(() => {
    if (!integrantes.includes(integranteSel)) {
      setIntegrantes(prev => [...prev, integranteSel]);
    }
  }, [integranteSel, integrantes, setIntegrantes]);

  const handleRemoveIntegrante = useCallback((integranteToRemove) => {
    setIntegrantes(prev => prev.filter(i => i !== integranteToRemove));
  }, [setIntegrantes]);

  return (
    <section className="integrantes">
      <h2>INTEGRANTES</h2>
      <div className="integrantes-controls">
        <select
          value={integranteSel}
          onChange={(e) => setIntegranteSel(e.target.value)}
        >
          {INTEGRANTES_OPCIONES.map((op) => (
            <option key={op} value={op}>
              {op}
            </option>
          ))}
        </select>
        <button onClick={handleAddIntegrante}>
          Agregar
        </button>
      </div>

      <ul>
        {integrantes.map((i, idx) => (
          <li key={`${i}-${idx}`}>
            {i}
            <button 
              onClick={() => handleRemoveIntegrante(i)}
              className="remove-button"
            >
              Eliminar
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};

// Componente para la agenda
const AgendaSection = ({ 
  agenda, 
  currentIndex, 
  sectionTime, 
  notes, 
  onAddNote, 
  onEditNote,
  onDeleteNote,
  onNavigateToAgreements
}) => {
  return (
    <section className="agenda">
      <h2>AGENDA DETALLADA</h2>
      <div className="cronometro-secciones">
        <span>
          Sección actual:{" "}
          {agenda[currentIndex] ? agenda[currentIndex].name : "Finalizada"}
        </span>
        <span>{formatTime(sectionTime)}</span>
      </div>
      <ol>
        {agenda.map((item, index) => (
          <AgendaItem 
            key={item.key}
            item={item}
            isCurrent={index === currentIndex}
            notes={notes[item.key] || []}
            onAddNote={onAddNote}
            onEditNote={onEditNote}
            onDeleteNote={onDeleteNote}
            onNavigateToAgreements={onNavigateToAgreements}
          />
        ))}
      </ol>
    </section>
  );
};

// Componente para cada item de la agenda
const AgendaItem = ({ item, isCurrent, notes, onAddNote, onEditNote, onDeleteNote, onNavigateToAgreements }) => {
  return (
    <li className={isCurrent ? "current-agenda-item" : ""}>
      {item.name} ({item.time} MIN)
      
      {item.isAgreement ? (
        <button onClick={() => onNavigateToAgreements(item.key)}>
          Gestionar {item.key === 'acuerdos' ? 'Acuerdos Anteriores' : 'Nuevos Acuerdos'}
        </button>
      ) : (
        <button onClick={() => onAddNote(item.key)}>
          Agregar nota
        </button>
      )}
      
      <div>
        {notes.map((n, i) => (
          <div key={i} className="note-item">
            {n}{" "}
            <button onClick={() => onEditNote(item.key, i, n)}>
              Modificar
            </button>
            <button onClick={() => onDeleteNote(item.key, i)}>
              Eliminar
            </button>
          </div>
        ))}
      </div>
    </li>
  );
};

// Función auxiliar para formatear tiempo
const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
};

const OperativoPage = () => {
  // Fecha
  const [fecha, setFecha] = useState("");

  // Timer total
  const [totalTime, setTotalTime] = useState(15 * 60); // 15 min
  const [isRunning, setIsRunning] = useState(false);

  // Agenda
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sectionTime, setSectionTime] = useState(AGENDA_ITEMS[0].time * 60);

  // Notas
  const [notes, setNotes] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [currentSection, setCurrentSection] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editNote, setEditNote] = useState({ index: null, text: "" });

  // Acuerdos
  const [acuerdosModalOpen, setAcuerdosModalOpen] = useState(false);
  const [currentAgreementType, setCurrentAgreementType] = useState("");
  const [acuerdos, setAcuerdos] = useState({
    acuerdos: [], // Acuerdos anteriores (historial)
    nuevos: []    // Nuevos acuerdos
  });

  // Historial de acuerdos (se carga desde localStorage)
  const [historialAcuerdos, setHistorialAcuerdos] = useState([]);

  // Integrantes
  const [integrantes, setIntegrantes] = useState([]);

  // Cargar historial de acuerdos desde localStorage al iniciar
  useEffect(() => {
    const historialGuardado = localStorage.getItem('historialAcuerdos');
    if (historialGuardado) {
      setHistorialAcuerdos(JSON.parse(historialGuardado));
    }
  }, []);

  // Guardar historial en localStorage cuando cambie
  useEffect(() => {
    localStorage.setItem('historialAcuerdos', JSON.stringify(historialAcuerdos));
  }, [historialAcuerdos]);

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

  // Cronómetro total
  useEffect(() => {
    if (!isRunning || totalTime <= 0) return;

    const timerId = setTimeout(() => setTotalTime(totalTime - 1), 1000);
    return () => clearTimeout(timerId);
  }, [isRunning, totalTime]);

  // Cronómetro por secciones
  useEffect(() => {
    if (!isRunning) return;
    
    if (sectionTime <= 0) {
      if (currentIndex + 1 < AGENDA_ITEMS.length) {
        setCurrentIndex(currentIndex + 1);
      } else {
        setIsRunning(false);
      }
      return;
    }

    const sectionTimerId = setTimeout(() => setSectionTime(sectionTime - 1), 1000);
    return () => clearTimeout(sectionTimerId);
  }, [isRunning, sectionTime, currentIndex]);

  // Resetear el tiempo de sección cuando cambia el índice actual
  useEffect(() => {
    if (currentIndex < AGENDA_ITEMS.length) {
      setSectionTime(AGENDA_ITEMS[currentIndex].time * 60);
    }
  }, [currentIndex]);

  // Notas - handlers optimizados con useCallback
  const handleOpenNoteModal = useCallback((sectionKey) => {
    setCurrentSection(sectionKey);
    setIsEditing(false);
    setEditNote({ index: null, text: "" });
    setModalOpen(true);
  }, []);

  const handleEditNote = useCallback((section, index, text) => {
    setCurrentSection(section);
    setIsEditing(true);
    setEditNote({ index, text });
    setModalOpen(true);
  }, []);

  const handleSaveNote = useCallback((noteText, editIndex = null) => {
    setNotes((prev) => {
      if (editIndex !== null) {
        // Modificar nota existente
        const updated = [...(prev[currentSection] || [])];
        updated[editIndex] = noteText;
        return { ...prev, [currentSection]: updated };
      } else {
        // Agregar nueva nota
        return {
          ...prev,
          [currentSection]: [...(prev[currentSection] || []), noteText],
        };
      }
    });
  }, [currentSection]);

  const handleDeleteNote = useCallback((section, index) => {
    setNotes((prev) => {
      const updated = [...(prev[section] || [])];
      updated.splice(index, 1);
      return { ...prev, [section]: updated };
    });
  }, []);

  const handleOpenAcuerdosModal = useCallback((agreementType) => {
    setCurrentAgreementType(agreementType);
    setAcuerdosModalOpen(true);
  }, []);

  const handleSaveAgreement = useCallback((agreement, isDeleteOperation = false) => {
    if (isDeleteOperation) {
      // Es una operación de eliminación (se pasa el array completo)
      setAcuerdos(prev => ({
        ...prev,
        [currentAgreementType]: agreement
      }));
    } else {
      // Es una operación de agregar nuevo acuerdo
      setAcuerdos(prev => ({
        ...prev,
        [currentAgreementType]: [...prev[currentAgreementType], agreement]
      }));

      // Si es un nuevo acuerdo, también lo agregamos al historial
      if (currentAgreementType === 'nuevos') {
        setHistorialAcuerdos(prev => [...prev, agreement]);
      }
    }
  }, [currentAgreementType]);

  // Mover acuerdos cumplidos al historial
  const handleMarcarComoCumplido = useCallback((index) => {
    setAcuerdos(prev => {
      const acuerdoCumplido = {...prev.nuevos[index], estado: "Cumplido"};
      const nuevosAcuerdos = prev.nuevos.filter((_, i) => i !== index);
      
      // Agregar al historial
      setHistorialAcuerdos(historial => [...historial, acuerdoCumplido]);
      
      return {
        ...prev,
        nuevos: nuevosAcuerdos
      };
    });
  }, []);

  // Generar Word con las notas e info
const generarWord = useCallback(async () => {
  try {
    const response = await fetch("/Operativo.docx");
    const arrayBuffer = await response.arrayBuffer();
    const zip = new PizZip(arrayBuffer);
    const doc = new Docxtemplater(zip, { paragraphLoop: true, linebreaks: true });

    // Filtrar las secciones que NO quieres mostrar en el Word
    const notasPorSeccion = AGENDA_ITEMS
      .filter(item => !item.isAgreement) // Excluir secciones de acuerdos
      .map((item) => ({
        seccion: item.name,
        notas: notes[item.key] || [],
      }));

    doc.setData({
      fecha,
      integrantes: integrantes.join(", "),
      agenda: notasPorSeccion,
      // Estos datos van a secciones separadas en el Word
      acuerdosAnteriores: historialAcuerdos,
      nuevosAcuerdos: acuerdos.nuevos
    });

    doc.render();

    const blob = doc.getZip().generate({ type: "blob" });
    saveAs(blob, "OperativoGenerado.docx");
  } catch (error) {
    console.error("Error generando Word:", error);
  }
}, [fecha, integrantes, notes, acuerdos, historialAcuerdos]);

  // Memoizar valores calculados
  const currentAgendaItem = useMemo(() => 
    AGENDA_ITEMS[currentIndex] || null, 
    [currentIndex]
  );

  return (
    <div className="container">
      <h1>AGENDA DE LA REUNIÓN OPERATIVA DE LA CENTRAL CCC VALLADOLID</h1>

      {/* Info */}
      <section className="info-reunion">
        <label>Identificador:</label>
        <span>REUNIÓN OPERATIVA</span>

        <label>Fecha:</label>
        <span>{fecha}</span>

        <label>Lugar:</label>
        <span>Sala de Juntas</span>

        <label>Duración:</label>
        <Timer 
          time={totalTime} 
          onStart={() => setIsRunning(true)} 
          onPause={() => setIsRunning(false)}
          isRunning={isRunning}
        />
      </section>

      {/* Integrantes */}
      <IntegrantesSection 
        integrantes={integrantes} 
        setIntegrantes={setIntegrantes} 
      />

      {/* Agenda */}
      <AgendaSection 
        agenda={AGENDA_ITEMS}
        currentIndex={currentIndex}
        sectionTime={sectionTime}
        notes={notes}
        onAddNote={handleOpenNoteModal}
        onEditNote={handleEditNote}
        onDeleteNote={handleDeleteNote}
        onNavigateToAgreements={handleOpenAcuerdosModal}
      />

      {/* Botón final de generar Word */}
      <section className="descargar">
        <button onClick={generarWord}>Descargar Word con notas</button>
      </section>

      {/* Modal de notas */}
      <NotesModal 
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        currentSection={currentSection}
        agenda={AGENDA_ITEMS}
        onSaveNote={handleSaveNote}
        editNote={editNote}
        isEditing={isEditing}
      />

      {/* Modal de acuerdos */}
      <AcuerdosModal 
        isOpen={acuerdosModalOpen}
        onClose={() => setAcuerdosModalOpen(false)}
        onSaveAgreement={handleSaveAgreement}
        agreementType={currentAgreementType}
        acuerdos={acuerdos[currentAgreementType] || []}
        historialAcuerdos={historialAcuerdos}
      />
    </div>
  );
};

export default React.memo(OperativoPage);