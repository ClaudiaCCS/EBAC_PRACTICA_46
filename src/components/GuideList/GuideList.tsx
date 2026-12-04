import { useState, useEffect, useRef, type FormEvent } from "react"
import { useDispatch, useSelector } from "react-redux"
import type { RootState, AppDispatch } from "../../store/store"
import { updateGuideStatus, transicionesPermitidas } from "../../store/guidesSlice"
import type { Guide } from "../../types"
import "./GuideList.css"



const estados: Record<number, string> = {
  0: "Cancelada",
  1: "Pendiente",
  2: "En tránsito",
  3: "Entregada",
}

const clasesEstado: Record<number, string> = {
  0: "modal__status--cancelado",
  1: "modal__status--pendiente",
  2: "modal__status--transito",
  3: "modal__status--entregado",
}

const iconosEstado: Record<number, string> = {
  0: "icono_cancelada.png",
  1: "icono_pendiente.png",
  2: "icono_transito.png",
  3: "icono_entregada.png",
}

const formatearFecha = (fecha: string): string => {
  const partes = fecha.split("-")
  return partes.length === 3 ? `${partes[2]}/${partes[1]}/${partes[0]}` : fecha
}

const obtenerFechaActual = (): string => {
  const hoy = new Date()
  return [
    hoy.getFullYear(),
    String(hoy.getMonth() + 1).padStart(2, "0"),
    String(hoy.getDate()).padStart(2, "0"),
  ].join("-")
}

function GuideList() {

  // Acceder al Store de Redux
  const dispatch = useDispatch<AppDispatch>()

  // Obtener las guías y el historial
  const { guides, history } = useSelector(
    (state: RootState) => state.guides
  )
  const [guiaSeleccionada, setGuiaSeleccionada] = useState<Guide | null>(null)
  const [guiaHistorial, setGuiaHistorial] = useState<Guide | null>(null)
  const [nuevoEstado, setNuevoEstado] = useState<number>(1)
  const [fechaCambio, setFechaCambio] = useState("")

  // Referencia al modal abierto
const modalRef = useRef<HTMLDivElement>(null)

// Referencia al botón que abrió el modal
const elementoQueAbrioRef = useRef<HTMLElement | null>(null)


  useEffect(() => {
    const modalAbierto = guiaSeleccionada !== null || guiaHistorial !== null

    if (modalAbierto) {
      const modal = modalRef.current

      if (!modal) return

      // Colocar el foco dentro del modal
      const primerElemento = guiaSeleccionada
        ? modal.querySelector<HTMLElement>("#estado_cambio")
        : modal.querySelector<HTMLElement>(".modal__cerrar")

      primerElemento?.focus()

      // Elementos que pueden recibir el foco
      const obtenerElementosEnfocables = () => {
        return Array.from(
          modal.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((elemento) => elemento.getClientRects().length > 0)
      }

      const controlarTeclado = (event: KeyboardEvent) => {
        // Cerrar con Escape
        if (event.key === "Escape") {
          event.preventDefault()

          if (guiaSeleccionada) {
            cerrarModal()
          } else {
            cerrarHistorial()
          }

          return
        }

        // Mantener el foco dentro del modal
        if (event.key === "Tab") {
          const elementos = obtenerElementosEnfocables()

          if (elementos.length === 0) {
            event.preventDefault()
            modal.focus()
            return
          }

          const primero = elementos[0]
          const ultimo = elementos[elementos.length - 1]

          if (event.shiftKey) {
            if (
              document.activeElement === primero ||
              !modal.contains(document.activeElement)
            ) {
              event.preventDefault()
              ultimo.focus()
            }
          } else {
            if (
              document.activeElement === ultimo ||
              !modal.contains(document.activeElement)
            ) {
              event.preventDefault()
              primero.focus()
            }
          }
        }
      }

      document.addEventListener("keydown", controlarTeclado)

      return () => {
        document.removeEventListener("keydown", controlarTeclado)
      }
    } else {
      // Regresar el foco al botón que abrió el modal
      elementoQueAbrioRef.current?.focus()
      elementoQueAbrioRef.current = null
    }
  }, [guiaSeleccionada, guiaHistorial])

  
const abrirModal = (guide: Guide, boton: HTMLButtonElement) => {
  const opciones = transicionesPermitidas[guide.estado] ?? []

  // No abrir el modal si el estado es definitivo
  if (opciones.length === 0) return

  elementoQueAbrioRef.current = boton

  setGuiaHistorial(null)
  setGuiaSeleccionada(guide)
  setNuevoEstado(opciones[0])
  setFechaCambio(obtenerFechaActual())
}


  const cerrarModal = () => setGuiaSeleccionada(null)

  const guardarCambios = (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault()

  if (!guiaSeleccionada || !fechaCambio) return

  // Actualizar el estado mediante Redux
  dispatch(
    updateGuideStatus({
      id: guiaSeleccionada.id,
      estado: nuevoEstado,
      fecha: fechaCambio,
    })
  )

  cerrarModal()
}

const abrirHistorial = (guide: Guide, boton: HTMLButtonElement) => {
  elementoQueAbrioRef.current = boton

  setGuiaSeleccionada(null)
  setGuiaHistorial(guide)
}

  const cerrarHistorial = () => setGuiaHistorial(null)

  const movimientos = guiaHistorial
    ? history.filter((movement) => movement.id === guiaHistorial.id)
    : []

  return (
    <section className="main__lista" id="listado" aria-labelledby = "titulo-listado">
      <h2 id = "titulo-listado">Lista de Guías</h2>
      <div className="main__lista--contenedor">
        <div className="main__lista--tabla">
          <table>
            <caption className = "visually-hidden">
              Listado de guías registradas y su estado actual
            </caption>
            <thead>
              <tr>
                <th scope = "col"># Guía</th>
                <th scope = "col">Estado actual</th>
                <th scope = "col">Origen</th>
                <th scope = "col">Destino</th>
                <th scope = "col">Última actualización</th>
                <th scope = "col">Actualizar estado</th>
                <th scope = "col">Ver Historial</th>
              </tr>
            </thead>
            <tbody>
              {guides.length === 0 ? (
                <tr><td colSpan={7}>No hay guías registradas.</td></tr>
              ) : (
                guides.map((guide) => (
                  <tr key={guide.id}>
                    <td>{guide.guia}</td>
                    <td>{estados[guide.estado] ?? "Desconocido"}</td>
                    <td>{guide.origen}</td>
                    <td>{guide.destino}</td>
                    <td>{formatearFecha(guide.fecha)}</td>
                    <td>
                      <button
                        type="button"
                        className="main__lista--actualizar"
                        aria-label={`Actualizar estado de ${guide.guia}`}
                        onClick={(event) => abrirModal(guide, event.currentTarget)}
                        disabled={
                          (transicionesPermitidas[guide.estado] ?? []).length === 0
                        }
                      >
                        🔄
                      </button>
                    </td>
                    <td>
                      <button type="button" className="main__lista--historial"
                        aria-label={`Ver historial de ${guide.guia}`}
                        onClick={(event) => abrirHistorial(guide, event.currentTarget)}>📋</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <button type="button" className="main__lista--vermas">Ver más</button>
      </div>

      {guiaSeleccionada && (
        <div className="modal__overlay">
          <div className="modal__contenedor" ref = {modalRef} tabIndex = {-1} role="dialog" aria-modal="true" aria-labelledby="titulo-modal">
            <div className="modal__titulo">
              <div className="modal__titulo--guia">
                <img src="/img/icono_paquete.png" className="modal__icono" alt="" />
                <h2 id="titulo-modal">Actualizar estado</h2>
              </div>
              <button type="button" className="modal__cerrar" onClick={cerrarModal} aria-label="Cerrar ventana">✕</button>
            </div>
            <div className="modal__detalle">
              <div className="modal__detalle--guia">
                <div className="modal__detalle--campo"><p>Guía: <span>{guiaSeleccionada.guia}</span></p></div>
                <div className="modal__detalle--campo"><p>Origen: <span>{guiaSeleccionada.origen}</span></p></div>
                <div className="modal__detalle--campo"><p>Destinatario: <span>{guiaSeleccionada.destinatario}</span></p></div>
              </div>
              <div className="modal__detalle--status">
                <div className="modal__detalle--campo"><p>Destino: <span>{guiaSeleccionada.destino}</span></p></div>
                <div className="modal__detalle--campostatus">
                  <p>Estado actual:</p>
                  <img src={`/img/${iconosEstado[guiaSeleccionada.estado] ?? "icono_pendiente.png"}`} className="modal__icono" alt="" />
                  <p>{estados[guiaSeleccionada.estado] ?? "Desconocido"}</p>
                </div>
              </div>
            </div>
            <div className="modal__cambio">
              <div className="modal__cambio--titulo">
                <img src="/img/icono_cambio.png" className="modal__icono" alt="" />
                <p>Nuevo estado</p>
              </div>
              <form className="modal__cambio--opcion" onSubmit={guardarCambios}>
                <div className="modal__cambio--campo">
                  <label htmlFor="estado_cambio" className="modal__cambio--label">Estado:</label>
                  
                  <select
                    id="estado_cambio"
                    name="estado_cambio"
                    value={nuevoEstado}
                    onChange={(event) =>
                      setNuevoEstado(Number(event.target.value))
                    }
                  >
                    {(transicionesPermitidas[guiaSeleccionada.estado] ?? []).map(
                      (estado) => (
                        <option key={estado} value={estado}>
                          {estado === 0 ? "Cancelar" : estados[estado]}
                        </option>
                      )
                    )}
                  </select>

                </div>
                <div className="modal__cambio--campo">
                  <label htmlFor="fecha_cambio" className="modal__cambio--label">Fecha de actualización:</label>
                  <input type="date" className="modal__cambio--input" id="fecha_cambio"
                    name="fecha_cambio" value={fechaCambio}
                    onChange={(event) => setFechaCambio(event.target.value)} required />
                </div>
                <button type="submit" className="modal__cambio--submit">Guardar cambios</button>
              </form>
            </div>
            <div className="modal__footer">
              <button type="button" className="modal__footer--cerrar" onClick={cerrarModal}>Cerrar</button>
            </div>
          </div>
        </div>
      )}

      {guiaHistorial && (
        <div className="modal__overlay">
          <div className="modal__contenedor" ref = {modalRef} tabIndex = {-1} role="dialog" aria-modal="true" aria-labelledby="titulo-historial">
            <div className="modal__titulo">
              <div className="modal__titulo--guia">
                <img src="/img/icono_historial.png" className="modal__icono" alt="" />
                <h2 id="titulo-historial">Historial de guía</h2>
              </div>
              <button type="button" className="modal__cerrar" onClick={cerrarHistorial} aria-label="Cerrar ventana">✕</button>
            </div>
            <div className="modal__detalle">
              <div className="modal__detalle--guia">
                <div className="modal__detalle--campo"><p>Guía: <span>{guiaHistorial.guia}</span></p></div>
                <div className="modal__detalle--campo"><p>Origen: <span>{guiaHistorial.origen}</span></p></div>
                <div className="modal__detalle--campo"><p>Destinatario: <span>{guiaHistorial.destinatario}</span></p></div>
              </div>
              <div className="modal__detalle--status">
                <div className="modal__detalle--campo"><p>Destino: <span>{guiaHistorial.destino}</span></p></div>
                <div className="modal__detalle--campostatus">
                  <p>Estado actual:</p>
                  <img src={`/img/${iconosEstado[guiaHistorial.estado] ?? "icono_pendiente.png"}`} className="modal__icono" alt="" />
                  <p>{estados[guiaHistorial.estado] ?? "Desconocido"}</p>
                </div>
              </div>
            </div>
            <div className="modal__estados">
              <div className="modal__estados--titulo">
                <img src="/img/icono_historial.png" className="modal__icono" alt="" />
                <p>Movimientos de la guía</p>
              </div>
              <div className="modal__estados--tabla">
                <table>
                  <caption className = "visually-hidden">
                    Historial de movimientos de la guía seleccionada
                  </caption>
                  <thead><tr><th scope = "col">Fecha</th><th scope = "col">Estado</th></tr></thead>
                  <tbody>
                    {movimientos.length === 0 ? (
                      <tr><td colSpan={2}>No hay movimientos registrados.</td></tr>
                    ) : (
                      movimientos.map((movement, index) => (
                        <tr key={`${movement.id}-${index}`}>
                          <td>{formatearFecha(movement.fecha)}</td>
                          <td className={clasesEstado[movement.estado] ?? ""}>
                            • {estados[movement.estado] ?? "Desconocido"}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="modal__footer">
              <button type="button" className="modal__footer--cerrar" onClick={cerrarHistorial}>Cerrar</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default GuideList
