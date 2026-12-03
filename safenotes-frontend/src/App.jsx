import { useEffect, useState } from "react";
import ListaNotas from "./components/ListaNotas";
import "./App.css";

const API_URL = "/api/notas";
const CATEGORIAS_RAPIDAS = ["General", "Estudio", "Trabajo", "Personal"];
const PRIORIDADES_TAREA = ["Media", "Alta", "Baja"];
const OWNER_TAG_REGEX = /^\[\[owner:([^\]]+)\]\]\s*/;

const REDES_SOCIALES = [
  {
    nombre: "Instagram",
    usuario: "@safe_notes",
    descripcion: "Novedades, capturas y actualizaciones del proyecto",
    url: "https://www.instagram.com/safe_notes?lqvp=MXR6cnRwbWp1a2RrYQ==",
  },
  {
    nombre: "Discord",
    usuario: "Servidor oficial",
    descripcion: "Comunidad, soporte y sugerencias en tiempo real",
    url: "https://discord.gg/FarBCW32",
  },
  {
    nombre: "GitHub",
    usuario: "Andreus26/SafeNotes-Proyecto",
    descripcion: "Código fuente completo y documentación técnica",
    url: "https://github.com/Andreus26/SafeNotes-Proyecto",
  },
];

function obtenerIdNota(nota) {
  return nota?.id ?? nota?.nota?.id;
}

function extraerDatosNota(nota) {
  if (nota?.nota && typeof nota.nota === "object") {
    return nota.nota;
  }
  return nota;
}

function parsearTextoConOwner(rawTexto) {
  const textoStr = String(rawTexto ?? "");
  const match = textoStr.match(OWNER_TAG_REGEX);
  if (match) {
    return {
      owner: match[1].toLowerCase(),
      textoLimpio: textoStr.replace(OWNER_TAG_REGEX, ""),
    };
  }
  return {
    owner: null,
    textoLimpio: textoStr,
  };
}

function normalizarNotaParaUi(nota) {
  const datos = extraerDatosNota(nota) ?? {};
  const { owner, textoLimpio } = parsearTextoConOwner(datos.texto);
  const base = nota?.nota && typeof nota.nota === "object" ? nota.nota : nota;
  return {
    ...base,
    texto: textoLimpio,
    categoria: datos.categoria ?? "General",
    importante: Boolean(datos.importante),
    _owner: owner,
  };
}

function claveTareasPorUsuario(usuario) {
  return usuario?.correo
    ? `safenotes_tareas_${usuario.correo.toLowerCase()}`
    : "safenotes_tareas_guest";
}

function leerTareasGuardadas(usuario) {
  try {
    const raw = localStorage.getItem(claveTareasPorUsuario(usuario));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [cuentas, setCuentas] = useState(() => {
    try {
      const guardadas = localStorage.getItem("safenotes_cuentas");
      return guardadas ? JSON.parse(guardadas) : [];
    } catch {
      return [];
    }
  });
  const [usuarioActual, setUsuarioActual] = useState(() => {
    try {
      const activa = localStorage.getItem("safenotes_sesion");
      return activa ? JSON.parse(activa) : null;
    } catch {
      return null;
    }
  });

  const [notas, setNotas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [texto, setTexto] = useState("");
  const [categoria, setCategoria] = useState("General");
  const [importante, setImportante] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");

  const [busqueda, setBusqueda] = useState("");
  const [soloImportantes, setSoloImportantes] = useState(false);

  const [resenas, setResenas] = useState(() => {
    try {
      const guardadas = localStorage.getItem("safenotes_resenas");
      return guardadas ? JSON.parse(guardadas) : [];
    } catch {
      return [];
    }
  });
  const [autorResena, setAutorResena] = useState("");
  const [calificacionResena, setCalificacionResena] = useState("5");
  const [comentarioResena, setComentarioResena] = useState("");
  const [mensajeResena, setMensajeResena] = useState("");

  const [tareas, setTareas] = useState(() => leerTareasGuardadas(usuarioActual));
  const [tituloTarea, setTituloTarea] = useState("");
  const [prioridadTarea, setPrioridadTarea] = useState("Media");
  const [filtroTareas, setFiltroTareas] = useState("todas");
  const [mensajeTarea, setMensajeTarea] = useState("");

  const [modalAuthAbierto, setModalAuthAbierto] = useState(false);
  const [modoAuth, setModoAuth] = useState("registro");
  const [pasoRegistro, setPasoRegistro] = useState("credenciales");
  const [correoAuth, setCorreoAuth] = useState("");
  const [contrasenaAuth, setContrasenaAuth] = useState("");
  const [nombreUsuarioAuth, setNombreUsuarioAuth] = useState("");
  const [errorAuth, setErrorAuth] = useState("");

  async function cargarNotas({ mostrarCargando = false } = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    try {
      if (mostrarCargando) {
        setCargando(true);
      }
      setError("");

      const respuesta = await fetch(API_URL, { signal: controller.signal });
      if (!respuesta.ok) {
        throw new Error(`Error HTTP ${respuesta.status}`);
      }
      const data = await respuesta.json();
      const lista = Array.isArray(data)
        ? data
        : Array.isArray(data?.content)
          ? data.content
          : Array.isArray(data?.notas)
            ? data.notas
            : [];

      setNotas(lista.map(normalizarNotaParaUi));
    } catch (err) {
      const detalle =
        err.name === "AbortError"
          ? "Tiempo de espera agotado al consultar /api/notas."
          : err.message;
      setError("No se pudieron cargar las notas: " + detalle);
    } finally {
      clearTimeout(timer);
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarNotas({ mostrarCargando: true });
  }, []);

  useEffect(() => {
    setTareas(leerTareasGuardadas(usuarioActual));
    setFiltroTareas("todas");
    setMensajeTarea("");
  }, [usuarioActual]);

  useEffect(() => {
    try {
      localStorage.setItem(
        claveTareasPorUsuario(usuarioActual),
        JSON.stringify(tareas)
      );
    } catch {
      // Ignorar errores de almacenamiento local
    }
  }, [tareas, usuarioActual]);

  useEffect(() => {
    try {
      localStorage.setItem("safenotes_resenas", JSON.stringify(resenas));
    } catch {
      // Ignorar errores de almacenamiento local
    }
  }, [resenas]);

  useEffect(() => {
    try {
      localStorage.setItem("safenotes_cuentas", JSON.stringify(cuentas));
    } catch {
      // Ignorar errores de almacenamiento local
    }
  }, [cuentas]);

  useEffect(() => {
    try {
      if (usuarioActual) {
        localStorage.setItem("safenotes_sesion", JSON.stringify(usuarioActual));
      } else {
        localStorage.removeItem("safenotes_sesion");
      }
    } catch {
      // Ignorar errores de almacenamiento local
    }
  }, [usuarioActual]);

  function abrirModalAuth(modo) {
    setModoAuth(modo);
    setPasoRegistro("credenciales");
    setErrorAuth("");
    setCorreoAuth("");
    setContrasenaAuth("");
    setNombreUsuarioAuth("");
    setModalAuthAbierto(true);
  }

  function cerrarModalAuth() {
    setModalAuthAbierto(false);
    setErrorAuth("");
  }

  function manejarContinuarRegistro(e) {
    e.preventDefault();
    const correoLimpio = correoAuth.trim().toLowerCase();
    const passLimpia = contrasenaAuth.trim();

    if (!correoLimpio || !correoLimpio.includes("@")) {
      setErrorAuth("Ingresa un correo electrónico válido.");
      return;
    }
    if (passLimpia.length < 4) {
      setErrorAuth("La contraseña debe tener al menos 4 caracteres.");
      return;
    }

    const yaExiste = cuentas.some(
      (cta) => cta.correo.toLowerCase() === correoLimpio
    );
    if (yaExiste) {
      setErrorAuth("Ese correo ya tiene una cuenta registrada. Intenta iniciar sesión.");
      return;
    }

    const sugerenciaUsuario = correoLimpio.split("@")[0].replace(/[^a-zA-Z0-9._-]/g, "");
    setNombreUsuarioAuth((prev) => prev || sugerenciaUsuario);
    setErrorAuth("");
    setPasoRegistro("usuario");
  }

  function manejarCompletarCuenta(e) {
    e.preventDefault();
    const usuarioLimpio = nombreUsuarioAuth.trim();
    if (!usuarioLimpio) {
      setErrorAuth("Escribe un nombre de usuario para finalizar.");
      return;
    }

    const correoLimpio = correoAuth.trim().toLowerCase();
    const nuevaCuenta = {
      id: Date.now(),
      correo: correoLimpio,
      contrasena: contrasenaAuth,
      username: usuarioLimpio,
    };

    setCuentas((prev) => [...prev, nuevaCuenta]);
    setUsuarioActual({
      correo: nuevaCuenta.correo,
      username: nuevaCuenta.username,
    });
    if (!autorResena.trim()) {
      setAutorResena(nuevaCuenta.username);
    }
    setMensaje(`¡Cuenta creada! Sesión iniciada como @${nuevaCuenta.username}.`);
    cerrarModalAuth();
  }

  function manejarIniciarSesion(e) {
    e.preventDefault();
    const correoLimpio = correoAuth.trim().toLowerCase();
    const passLimpia = contrasenaAuth.trim();

    if (!correoLimpio || !passLimpia) {
      setErrorAuth("Completa tu correo y contraseña.");
      return;
    }

    const encontrada = cuentas.find(
      (cta) =>
        cta.correo.toLowerCase() === correoLimpio && cta.contrasena === passLimpia
    );

    if (!encontrada) {
      setErrorAuth("Correo o contraseña incorrectos.");
      return;
    }

    setUsuarioActual({
      correo: encontrada.correo,
      username: encontrada.username,
    });
    if (!autorResena.trim()) {
      setAutorResena(encontrada.username);
    }
    setMensaje(`Sesión iniciada como @${encontrada.username}.`);
    cerrarModalAuth();
  }

  function manejarCerrarSesion() {
    setUsuarioActual(null);
    setMensaje("Sesión cerrada. Ahora ves el espacio de invitado.");
  }

  async function manejarGuardar(e) {
    e.preventDefault();
    if (guardando) return;

    if (!texto.trim()) {
      setMensaje("Escribe el texto de la nota antes de guardar.");
      return;
    }

    const ownerPrefix = usuarioActual?.correo
      ? `[[owner:${usuarioActual.correo.toLowerCase()}]] `
      : "";

    const cuerpoPeticion = {
      texto: `${ownerPrefix}${texto.trim()}`,
      categoria: categoria.trim() || "General",
      importante,
    };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    try {
      setGuardando(true);
      setMensaje("");

      const respuesta = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cuerpoPeticion),
        signal: controller.signal,
      });

      if (!respuesta.ok) {
        throw new Error(`Error HTTP ${respuesta.status}`);
      }

      setTexto("");
      setCategoria("General");
      setImportante(false);
      setMensaje("Nota guardada correctamente.");
      await cargarNotas({ mostrarCargando: false });
    } catch (err) {
      const detalle =
        err.name === "AbortError"
          ? "Tiempo de espera agotado al guardar la nota."
          : err.message;
      setMensaje("No se pudo guardar en el servidor: " + detalle);
    } finally {
      clearTimeout(timer);
      setGuardando(false);
    }
  }

  async function editarNota(idNota, datosActualizados) {
    if (!idNota) return false;

    const textoLimpio = String(datosActualizados?.texto ?? "").trim();
    if (!textoLimpio) {
      setMensaje("El texto de la nota no puede estar vacío.");
      return false;
    }

    const objetivo = notas.find((n) => obtenerIdNota(n) === idNota);
    const ownerActual = objetivo?._owner ?? usuarioActual?.correo?.toLowerCase() ?? null;
    const ownerPrefix = ownerActual ? `[[owner:${ownerActual}]] ` : "";

    const cuerpoPeticion = {
      texto: `${ownerPrefix}${textoLimpio}`,
      categoria: String(datosActualizados?.categoria ?? "General").trim() || "General",
      importante: Boolean(datosActualizados?.importante),
    };

    try {
      setMensaje("");
      const respuesta = await fetch(`${API_URL}/${idNota}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cuerpoPeticion),
      });

      if (!respuesta.ok) {
        throw new Error(`Error HTTP ${respuesta.status}`);
      }

      await cargarNotas({ mostrarCargando: false });
      setMensaje(`Nota #${idNota} actualizada correctamente.`);
      return true;
    } catch (err) {
      setMensaje("No se pudo actualizar la nota: " + err.message);
      return false;
    }
  }

  async function eliminarNota(idNota) {
    if (!idNota) return;

    try {
      setMensaje("");
      const respuesta = await fetch(`${API_URL}/${idNota}`, {
        method: "DELETE",
      });

      if (!respuesta.ok && respuesta.status !== 404) {
        throw new Error(`Error HTTP ${respuesta.status}`);
      }

      await cargarNotas({ mostrarCargando: false });
      setMensaje(`Nota #${idNota} eliminada.`);
    } catch (err) {
      setMensaje("No se pudo eliminar la nota: " + err.message);
    }
  }

  async function alternarImportante(idNota) {
    const objetivo = notas.find((nota) => obtenerIdNota(nota) === idNota);
    if (!objetivo) return;

    await editarNota(idNota, {
      texto: objetivo.texto ?? "",
      categoria: objetivo.categoria ?? "General",
      importante: !Boolean(objetivo.importante),
    });
  }

  function manejarEnviarResena(e) {
    e.preventDefault();
    if (!comentarioResena.trim()) {
      setMensajeResena("Escribe una reseña o sugerencia antes de enviar.");
      return;
    }

    const nuevaResena = {
      id: Date.now(),
      autor:
        autorResena.trim() ||
        (usuarioActual ? `@${usuarioActual.username}` : "Usuario invitado"),
      calificacion: Number(calificacionResena) || 5,
      comentario: comentarioResena.trim(),
    };

    setResenas((prev) => [nuevaResena, ...prev]);
    setAutorResena(usuarioActual ? usuarioActual.username : "");
    setCalificacionResena("5");
    setComentarioResena("");
    setMensajeResena("¡Gracias! Tu reseña quedó registrada.");
  }

  function eliminarResena(idResena) {
    setResenas((prev) => prev.filter((item) => item.id !== idResena));
    setMensajeResena("Reseña eliminada.");
  }

  function limpiarResenas() {
    setResenas([]);
    setMensajeResena("Todas las reseñas fueron eliminadas.");
  }

  function manejarAgregarTarea(e) {
    e.preventDefault();
    if (!tituloTarea.trim()) {
      setMensajeTarea("Escribe qué tarea quieres agregar.");
      return;
    }

    const nuevaTarea = {
      id: Date.now(),
      titulo: tituloTarea.trim(),
      prioridad: prioridadTarea,
      completada: false,
    };

    setTareas((prev) => [nuevaTarea, ...prev]);
    setTituloTarea("");
    setPrioridadTarea("Media");
    setMensajeTarea("Tarea agregada.");
  }

  function alternarTarea(idTarea) {
    setTareas((prev) =>
      prev.map((item) =>
        item.id === idTarea ? { ...item, completada: !item.completada } : item
      )
    );
  }

  function eliminarTarea(idTarea) {
    setTareas((prev) => prev.filter((item) => item.id !== idTarea));
    setMensajeTarea("Tarea eliminada.");
  }

  function limpiarCompletadas() {
    setTareas((prev) => prev.filter((item) => !item.completada));
    setMensajeTarea("Tareas completadas eliminadas.");
  }

  const notasDeUsuario = notas.filter((nota) => {
    const ownerNota = nota._owner ?? null;
    if (usuarioActual?.correo) {
      return ownerNota === usuarioActual.correo.toLowerCase();
    }
    return ownerNota === null;
  });

  const tareasFiltradas = tareas.filter((item) => {
    if (filtroTareas === "pendientes") return !item.completada;
    if (filtroTareas === "completadas") return item.completada;
    return true;
  });

  const tareasPendientesCount = tareas.filter((item) => !item.completada).length;

  const notasFiltradas = notasDeUsuario.filter((nota) => {
    const q = busqueda.trim().toLowerCase();
    const t = String(nota?.texto ?? "").toLowerCase();
    const c = String(nota?.categoria ?? "").toLowerCase();
    const cumpleTexto = !q || t.includes(q) || c.includes(q);
    const cumpleImportante = !soloImportantes || Boolean(nota?.importante);
    return cumpleTexto && cumpleImportante;
  });

  const totalMostradas = cargando ? "..." : notasFiltradas.length;
  const totalImportantes = notasDeUsuario.filter(
    (nota) => Boolean(nota?.importante)
  ).length;

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="brand-group">
          <div className="brand-logo" aria-hidden="true">
            <svg
              viewBox="0 0 32 32"
              width="26"
              height="26"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M16 3L26 7.5V15.5C26 22.1 21.7 27.6 16 29.5C10.3 27.6 6 22.1 6 15.5V7.5L16 3Z"
                fill="rgba(59, 130, 246, 0.22)"
                stroke="#60a5fa"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M11.5 16.2L14.5 19.2L20.8 12.8"
                stroke="#93c5fd"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <div className="brand-title-row">
              <h1>Safe Notes</h1>
              <span className="status-pill">Activo</span>
            </div>
            <p>
              Gestor de notas y tareas conectado a <code>/api/notas</code>
            </p>
          </div>
        </div>

        <div className="header-actions">
          <span className="summary-chip">
            Notas: <strong>{cargando ? "..." : notasDeUsuario.length}</strong> · Destacadas:{" "}
            <strong>{cargando ? "..." : totalImportantes}</strong> · Tareas pendientes:{" "}
            <strong>{tareasPendientesCount}</strong>
          </span>

          {usuarioActual ? (
            <>
              <span className="user-badge">@{usuarioActual.username}</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={manejarCerrarSesion}
              >
                Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => abrirModalAuth("login")}
              >
                Iniciar sesión
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => abrirModalAuth("registro")}
              >
                Crear cuenta
              </button>
            </>
          )}

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => cargarNotas({ mostrarCargando: false })}
          >
            Actualizar
          </button>
        </div>
      </header>

      <div className="main-grid">
        <section id="crear-nota" className="card-panel">
          <h2>Nueva nota</h2>
          <form onSubmit={manejarGuardar}>
            <div className="form-field">
              <label htmlFor="categoria">Categoría</label>
              <input
                id="categoria"
                type="text"
                placeholder="Ej. General, Estudio, Trabajo"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
              />
              <div className="quick-chips">
                {CATEGORIAS_RAPIDAS.map((item) => {
                  const activa = categoria.trim().toLowerCase() === item.toLowerCase();
                  return (
                    <button
                      key={item}
                      type="button"
                      className={`chip-btn ${activa ? "is-active" : ""}`}
                      onClick={() => setCategoria(item)}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="form-field">
              <div className="label-row">
                <label htmlFor="texto">Texto de la nota</label>
                <span className="char-counter">{texto.length} car.</span>
              </div>
              <textarea
                id="texto"
                rows="4"
                placeholder="Escribe tu nota..."
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
              />
            </div>

            <div className="form-footer">
              <label className="checkbox-field">
                <input
                  type="checkbox"
                  checked={importante}
                  onChange={(e) => setImportante(e.target.checked)}
                />
                Importante
              </label>

              <button type="submit" className="btn btn-primary" disabled={guardando}>
                {guardando ? "Guardando..." : "Guardar"}
              </button>
            </div>

            {mensaje && <p className="feedback-info">{mensaje}</p>}
          </form>
        </section>

        <section id="mis-notas" className="card-panel">
          <div className="panel-heading-row">
            <h2>Notas ({totalMostradas})</h2>
            {(busqueda || soloImportantes) && (
              <button
                type="button"
                className="link-reset"
                onClick={() => {
                  setBusqueda("");
                  setSoloImportantes(false);
                }}
              >
                Limpiar filtros
              </button>
            )}
          </div>

          <div className="filter-bar">
            <input
              type="search"
              placeholder="Buscar nota o categoría..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            <button
              type="button"
              className={soloImportantes ? "btn btn-primary" : "btn btn-secondary"}
              onClick={() => setSoloImportantes((prev) => !prev)}
            >
              {soloImportantes ? "Solo importantes" : "Todas"}
            </button>
          </div>

          {cargando && <p>Cargando notas...</p>}
          {error && <p className="feedback-error">{error}</p>}
          {!cargando && !error && (
            <ListaNotas
              notas={notasFiltradas}
              onAlternarImportante={alternarImportante}
              onEditarNota={editarNota}
              onEliminarNota={eliminarNota}
            />
          )}
        </section>
      </div>

      <section id="mis-tareas" className="card-panel tasks-section">
        <div className="panel-heading-row">
          <div>
            <h2>Tareas ({tareasPendientesCount} pendientes)</h2>
            <p className="footer-subtitle">
              Organiza tus pendientes diarios y márcalos al completarlos.
            </p>
          </div>
          {tareas.some((item) => item.completada) && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={limpiarCompletadas}
            >
              Limpiar completadas
            </button>
          )}
        </div>

        <form onSubmit={manejarAgregarTarea} className="task-form-row">
          <input
            type="text"
            placeholder="Nueva tarea (ej. Grabar video de demostración)..."
            value={tituloTarea}
            onChange={(e) => setTituloTarea(e.target.value)}
          />
          <select
            value={prioridadTarea}
            onChange={(e) => setPrioridadTarea(e.target.value)}
            aria-label="Prioridad de la tarea"
          >
            {PRIORIDADES_TAREA.map((prio) => (
              <option key={prio} value={prio}>
                Prioridad: {prio}
              </option>
            ))}
          </select>
          <button type="submit" className="btn btn-primary btn-sm">
            Agregar tarea
          </button>
        </form>

        <div className="task-filters">
          <button
            type="button"
            className={`chip-btn ${filtroTareas === "todas" ? "is-active" : ""}`}
            onClick={() => setFiltroTareas("todas")}
          >
            Todas ({tareas.length})
          </button>
          <button
            type="button"
            className={`chip-btn ${filtroTareas === "pendientes" ? "is-active" : ""}`}
            onClick={() => setFiltroTareas("pendientes")}
          >
            Pendientes ({tareasPendientesCount})
          </button>
          <button
            type="button"
            className={`chip-btn ${filtroTareas === "completadas" ? "is-active" : ""}`}
            onClick={() => setFiltroTareas("completadas")}
          >
            Completadas ({tareas.length - tareasPendientesCount})
          </button>
        </div>

        {mensajeTarea && <p className="feedback-info">{mensajeTarea}</p>}

        {tareasFiltradas.length === 0 ? (
          <p className="empty-tasks-text">No hay tareas en este filtro.</p>
        ) : (
          <ul className="task-list">
            {tareasFiltradas.map((tarea) => (
              <li
                key={tarea.id}
                className={`task-item ${tarea.completada ? "is-completed" : ""}`}
              >
                <label className="task-check-label">
                  <input
                    type="checkbox"
                    checked={tarea.completada}
                    onChange={() => alternarTarea(tarea.id)}
                  />
                  <span className="task-title">{tarea.titulo}</span>
                </label>

                <div className="task-item-actions">
                  <span className="note-badge">{tarea.prioridad}</span>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => eliminarTarea(tarea.id)}
                  >
                    Borrar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <footer className="app-footer-section">
        <div className="footer-grid">
          <section className="card-panel">
            <div className="panel-heading-row">
              <div>
                <h2>Reseñas y sugerencias para mejorar</h2>
                <p className="footer-subtitle">
                  Déjanos tu opinión o ideas para mejorar Safe Notes.
                </p>
              </div>
              {resenas.length > 0 && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={limpiarResenas}
                >
                  Limpiar todas
                </button>
              )}
            </div>

            <form onSubmit={manejarEnviarResena} className="review-form">
              <div className="review-row">
                <div className="form-field compact-field">
                  <label htmlFor="autor-resena">Nombre (opcional)</label>
                  <input
                    id="autor-resena"
                    type="text"
                    placeholder="Ej. Andrés"
                    value={autorResena}
                    onChange={(e) => setAutorResena(e.target.value)}
                  />
                </div>

                <div className="form-field compact-field">
                  <label htmlFor="calificacion-resena">Calificación</label>
                  <select
                    id="calificacion-resena"
                    value={calificacionResena}
                    onChange={(e) => setCalificacionResena(e.target.value)}
                  >
                    <option value="5">5 / 5 - Excelente</option>
                    <option value="4">4 / 5 - Muy buena</option>
                    <option value="3">3 / 5 - Buena</option>
                    <option value="2">2 / 5 - Puede mejorar</option>
                    <option value="1">1 / 5 - Básica</option>
                  </select>
                </div>
              </div>

              <div className="form-field compact-field">
                <label htmlFor="comentario-resena">Tu reseña o mejora</label>
                <textarea
                  id="comentario-resena"
                  rows="2"
                  placeholder="Escribe qué te gustaría mejorar en la página..."
                  value={comentarioResena}
                  onChange={(e) => setComentarioResena(e.target.value)}
                />
              </div>

              <div className="form-footer">
                <button type="submit" className="btn btn-primary btn-sm">
                  Enviar reseña
                </button>
                {mensajeResena && <span className="feedback-inline">{mensajeResena}</span>}
              </div>
            </form>

            {resenas.length > 0 && (
              <div className="reviews-list">
                {resenas.map((item) => (
                  <article key={item.id} className="review-item">
                    <div className="review-item-top">
                      <strong>{item.autor}</strong>
                      <div className="review-item-meta">
                        <span className="note-badge">{item.calificacion}/5</span>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => eliminarResena(item.id)}
                        >
                          Borrar
                        </button>
                      </div>
                    </div>
                    <p className="note-body">{item.comentario}</p>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="card-panel social-panel">
            <h2>Redes sociales</h2>
            <p className="footer-subtitle">
              Sigue las cuentas oficiales de Safe Notes y revisa el repositorio.
            </p>

            <div className="social-links">
              {REDES_SOCIALES.map((red) => (
                <a
                  key={red.nombre}
                  href={red.url}
                  target="_blank"
                  rel="noreferrer"
                  className="social-link-card"
                >
                  <div className="social-link-top">
                    <strong>{red.nombre}</strong>
                    <span className="social-handle">{red.usuario}</span>
                  </div>
                  <span>{red.descripcion}</span>
                </a>
              ))}
            </div>
          </section>
        </div>

        <div className="site-footer-card">
          <div className="site-footer-top">
            <div className="site-footer-brand">
              <div className="brand-group">
                <div className="brand-logo" aria-hidden="true">
                  <svg
                    viewBox="0 0 32 32"
                    width="24"
                    height="24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M16 3L26 7.5V15.5C26 22.1 21.7 27.6 16 29.5C10.3 27.6 6 22.1 6 15.5V7.5L16 3Z"
                      fill="rgba(59, 130, 246, 0.22)"
                      stroke="#60a5fa"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M11.5 16.2L14.5 19.2L20.8 12.8"
                      stroke="#93c5fd"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div>
                  <h3>Safe Notes</h3>
                  <span className="status-pill">Versión Web 1.0</span>
                </div>
              </div>
              <p className="site-footer-desc">
                Safe Notes es un gestor web rápido y sencillo para crear, categorizar
                y destacar tus notas importantes junto con tus tareas diarias en un solo
                espacio.
              </p>
              <div className="site-footer-badges">
                <a
                  href="https://www.instagram.com/safe_notes?lqvp=MXR6cnRwbWp1a2RrYQ=="
                  target="_blank"
                  rel="noreferrer"
                  className="footer-pill-btn"
                >
                  Instagram · @safe_notes
                </a>
                <a
                  href="https://discord.gg/FarBCW32"
                  target="_blank"
                  rel="noreferrer"
                  className="footer-pill-btn"
                >
                  Discord · Comunidad
                </a>
              </div>
            </div>

            <div className="site-footer-columns">
              <div className="footer-col">
                <h4>Safe Notes</h4>
                <ul>
                  <li>
                    <a href="#crear-nota">Crear nueva nota</a>
                  </li>
                  <li>
                    <a href="#mis-notas">Notas guardadas</a>
                  </li>
                  <li>
                    <a href="#mis-tareas">Gestor de tareas</a>
                  </li>
                  <li>
                    <button
                      type="button"
                      className="footer-link-btn"
                      onClick={() => {
                        setSoloImportantes(true);
                        document
                          .getElementById("mis-notas")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }}
                    >
                      Notas destacadas
                    </button>
                  </li>
                </ul>
              </div>

              <div className="footer-col">
                <h4>Comunidad</h4>
                <ul>
                  <li>
                    <a
                      href="https://www.instagram.com/safe_notes?lqvp=MXR6cnRwbWp1a2RrYQ=="
                      target="_blank"
                      rel="noreferrer"
                    >
                      Instagram oficial
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://discord.gg/FarBCW32"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Servidor de Discord
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://github.com/Andreus26/SafeNotes-Proyecto"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Repositorio GitHub
                    </a>
                  </li>
                </ul>
              </div>

              <div className="footer-col">
                <h4>Desarrolladores</h4>
                <ul>
                  <li>
                    <a href="/api/notas" target="_blank" rel="noreferrer">
                      REST API (/api/notas)
                    </a>
                  </li>
                  <li>
                    <span>Backend: Spring Boot</span>
                  </li>
                  <li>
                    <span>Base de datos: MySQL 8.0</span>
                  </li>
                  <li>
                    <span>Despliegue: Docker Compose</span>
                  </li>
                </ul>
              </div>

              <div className="footer-col">
                <h4>Proyecto</h4>
                <ul>
                  <li>
                    <span>Persistencia local y API</span>
                  </li>
                  <li>
                    <span>Edición y filtrado rápido</span>
                  </li>
                  <li>
                    <span>Entrega Semana 7</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="site-footer-bottom">
            <span>© 2026 Safe Notes · Todos los derechos reservados.</span>
            <span>React + Vite · Spring Boot · MySQL</span>
          </div>
        </div>
      </footer>

      {modalAuthAbierto && (
        <div className="modal-backdrop" onClick={cerrarModalAuth}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                {modoAuth === "registro"
                  ? pasoRegistro === "credenciales"
                    ? "Crear cuenta"
                    : "Elige tu nombre de usuario"
                  : "Iniciar sesión"}
              </h2>
              <button
                type="button"
                className="modal-close-btn"
                onClick={cerrarModalAuth}
                aria-label="Cerrar ventana"
              >
                ×
              </button>
            </div>

            {modoAuth === "registro" ? (
              pasoRegistro === "credenciales" ? (
                <form onSubmit={manejarContinuarRegistro}>
                  <p className="modal-subtitle">
                    Paso 1 de 2: ingresa tu correo y contraseña.
                  </p>

                  <div className="form-field">
                    <label htmlFor="auth-correo-reg">Correo electrónico</label>
                    <input
                      id="auth-correo-reg"
                      type="email"
                      placeholder="tu@correo.com"
                      value={correoAuth}
                      onChange={(e) => setCorreoAuth(e.target.value)}
                      autoFocus
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="auth-pass-reg">Contraseña</label>
                    <input
                      id="auth-pass-reg"
                      type="password"
                      placeholder="Mínimo 4 caracteres"
                      value={contrasenaAuth}
                      onChange={(e) => setContrasenaAuth(e.target.value)}
                    />
                  </div>

                  {errorAuth && <p className="feedback-error">{errorAuth}</p>}

                  <div className="modal-actions">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setModoAuth("login");
                        setErrorAuth("");
                      }}
                    >
                      Ya tengo cuenta
                    </button>
                    <button type="submit" className="btn btn-primary">
                      Crear
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={manejarCompletarCuenta}>
                  <p className="modal-subtitle">
                    Paso 2 de 2: ¿qué nombre de usuario quieres usar para{" "}
                    <strong>{correoAuth}</strong>?
                  </p>

                  <div className="form-field">
                    <label htmlFor="auth-username">Nombre de usuario</label>
                    <input
                      id="auth-username"
                      type="text"
                      placeholder="Ej. andres_dev"
                      value={nombreUsuarioAuth}
                      onChange={(e) => setNombreUsuarioAuth(e.target.value)}
                      autoFocus
                    />
                  </div>

                  {errorAuth && <p className="feedback-error">{errorAuth}</p>}

                  <div className="modal-actions">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setPasoRegistro("credenciales");
                        setErrorAuth("");
                      }}
                    >
                      Atrás
                    </button>
                    <button type="submit" className="btn btn-primary">
                      Listo
                    </button>
                  </div>
                </form>
              )
            ) : (
              <form onSubmit={manejarIniciarSesion}>
                <p className="modal-subtitle">
                  Ingresa con el correo y contraseña de tu cuenta.
                </p>

                <div className="form-field">
                  <label htmlFor="auth-correo-login">Correo electrónico</label>
                  <input
                    id="auth-correo-login"
                    type="email"
                    placeholder="tu@correo.com"
                    value={correoAuth}
                    onChange={(e) => setCorreoAuth(e.target.value)}
                    autoFocus
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="auth-pass-login">Contraseña</label>
                  <input
                    id="auth-pass-login"
                    type="password"
                    placeholder="Tu contraseña"
                    value={contrasenaAuth}
                    onChange={(e) => setContrasenaAuth(e.target.value)}
                  />
                </div>

                {errorAuth && <p className="feedback-error">{errorAuth}</p>}

                <div className="modal-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setModoAuth("registro");
                      setPasoRegistro("credenciales");
                      setErrorAuth("");
                    }}
                  >
                    Crear cuenta
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Entrar
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}