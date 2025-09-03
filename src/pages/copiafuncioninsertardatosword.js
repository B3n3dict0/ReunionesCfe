import React, { useState } from "react";
import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
import { saveAs } from "file-saver";

const OperativoPage = () => {
  const [resumen, setResumen] = useState("");

  const generarWord = async () => {
    try {
      // Cargar el archivo de la plantilla
      const response = await fetch("/Operativo.docx");
      const arrayBuffer = await response.arrayBuffer();

      // Crear instancia de PizZip y Docxtemplater
      const zip = new PizZip(arrayBuffer);
      const doc = new Docxtemplater(zip, { paragraphLoop: true, linebreaks: true });

      // Reemplazar la variable dentro de la tabla
      doc.setData({ resumen });

      // Procesar el documento
      doc.render();

      // Generar el archivo final
      const blob = doc.getZip().generate({ type: "blob" });
      saveAs(blob, "OperativoGenerado.docx");
    } catch (error) {
      console.error("Error generando Word:", error);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Generar Operativo</h2>
      <textarea
        value={resumen}
        onChange={(e) => setResumen(e.target.value)}
        placeholder="Escribe el resumen aquí..."
        rows={6}
        style={{ width: "100%", marginBottom: "10px" }}
      />
      <button onClick={generarWord}>Generar Word</button>
    </div>
  );
};

export default OperativoPage;
