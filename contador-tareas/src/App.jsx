import React, { useState, useEffect, useMemo, useRef } from 'react';
import './App.css';

function App() {
  const [tareas, setTareas] = useState(() => {
    const tareasGuardadas = localStorage.getItem('tareas');
    return tareasGuardadas ? JSON.parse(tareasGuardadas) : [];
  });
  const [tareasBorradas, setTareasBorradas] = useState([]);
  const [nuevaTarea, setNuevaTarea] = useState('');
  const [duracion, setDuracion] = useState('');
  const [filtro, setFiltro] = useState('todas');
  const [minDuracion, setMinDuracion] = useState('');
  const inputNombreRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('tareas', JSON.stringify(tareas));
  }, [tareas]);

  const calcularTiempoTotal = useMemo(() => {
    return tareas.reduce((total, tarea) => total + tarea.duracion, 0);
  }, [tareas]);

  useEffect(() => {
    document.title = `Total: ${calcularTiempoTotal} minutos`;
  }, [calcularTiempoTotal]);

  const agregarTarea = () => {
    if (nuevaTarea && duracion) {
      const nuevaTareaObj = {
        id: Date.now(),
        nombre: nuevaTarea,
        duracion: parseInt(duracion),
        completada: false
      };
      setTareas([nuevaTareaObj, ...tareas]);
      setNuevaTarea('');
      setDuracion('');
      inputNombreRef.current.focus();
    }
  };

  const borrarTarea = (id) => {
    const tareaAEliminar = tareas.find(t => t.id === id);
    if (tareaAEliminar) {
      setTareasBorradas([tareaAEliminar, ...tareasBorradas]);
      setTareas(tareas.filter(t => t.id !== id));
    }
  };

  const recuperarTarea = (id) => {
    const tareaRecuperada = tareasBorradas.find(t => t.id === id);
    if (tareaRecuperada) {
      setTareas([tareaRecuperada, ...tareas]);
      setTareasBorradas(tareasBorradas.filter(t => t.id !== id));
    }
  };

  const toggleCompletada = (id) => {
    setTareas(
      tareas.map(t =>
        t.id === id ? { ...t, completada: !t.completada } : t
      )
    );
  };

  const tareasFiltradas = useMemo(() => {
    let filtradas = [...tareas];
    if (filtro === 'recientes') filtradas = filtradas.slice(-3);
    else if (filtro === 'largas' && minDuracion !== '') {
      filtradas = filtradas.filter(t => t.duracion >= Number(minDuracion));
    }
    return filtradas;
  }, [tareas, filtro, minDuracion]);

  return (
    <div className="fondo-negro">
      <div className="app-box">
        <h1>Contador de Tareas</h1>

        <div className="inputs">
          <input
            ref={inputNombreRef}
            type="text"
            value={nuevaTarea}
            onChange={(e) => setNuevaTarea(e.target.value)}
            placeholder="Nombre de la tarea"
          />
          <input
            type="number"
            value={duracion}
            onChange={(e) => setDuracion(e.target.value)}
            placeholder="Duración en minutos"
          />
          <button className="agregar" onClick={agregarTarea}>Agregar tarea</button>
        </div>

        <h2>Filtros</h2>
        <div className="filtros">
          <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="todas">Todas</option>
            <option value="recientes">Recientes</option>
            <option value="largas">Por duración</option>
          </select>
          {filtro === 'largas' && (
            <input
              type="number"
              value={minDuracion}
              onChange={(e) => setMinDuracion(e.target.value)}
              placeholder="Duración mínima"
            />
          )}
        </div>

        <h2>Tareas</h2>
        <ul className="lista-tareas">
          {tareasFiltradas.map((tarea, index) => (
            <li key={tarea.id} className={tarea.completada ? 'completada' : ''}>
              <div className="tarea-item">
                <span>{index + 1}. </span>
                <input
                  type="checkbox"
                  checked={tarea.completada}
                  onChange={() => toggleCompletada(tarea.id)}
                />
                <span>{tarea.nombre}: {tarea.duracion} min</span>
              </div>
              <button onClick={() => borrarTarea(tarea.id)}>Borrar</button>
            </li>
          ))}
        </ul>

        {tareasBorradas.length > 0 && (
          <>
            <h2>Tareas eliminadas</h2>
            <ul className="lista-tareas-borradas">
              {tareasBorradas.map(tarea => (
                <li key={tarea.id} className="borrada">
                  <span>{tarea.nombre}: {tarea.duracion} min</span>
                  <button onClick={() => recuperarTarea(tarea.id)}>Recuperar</button>
                </li>
              ))}
            </ul>
          </>
        )}

        <h3>Total de tiempo: {calcularTiempoTotal} minutos</h3>
      </div>
    </div>
  );
}

export default App;
