import { useState, type FormEvent } from "react"
import { useSelector } from "react-redux"
import type { RootState } from "../../store/store"
import type { Guide } from "../../types"
import "./GuideHistory.css"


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

const formatearFecha = (fecha: string): string => {
  const [year, month, day] = fecha.split("-")
  return `${day}/${month}/${year}`
}

function GuideHistory() {
  const { guides, history } = useSelector(
    (state: RootState) => state.guides
  )

  const [numeroGuia, setNumeroGuia] = useState("")
  const [guiaEncontrada, setGuiaEncontrada] = useState<Guide | null>(null)
  const [mensaje, setMensaje] = useState(
    "Indica una guía para mostrar su historial."
  )

  // Buscar una guía
  const buscarGuia = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const busqueda = numeroGuia.trim().toLowerCase()

    if (!busqueda) {
      setGuiaEncontrada(null)
      setMensaje("Por favor, captura un número de guía.")
      return
    }

    const guia = guides.find(
      (item) => item.guia.trim().toLowerCase() === busqueda
    )

    if (!guia) {
      setGuiaEncontrada(null)
      setMensaje("Guía no encontrada.")
      return
    }

    setGuiaEncontrada(guia)
    setMensaje("")
  };

  // Obtener movimientos de la guía encontrada
  const movimientos = guiaEncontrada
    ? history
        .filter((movement) => movement.id === guiaEncontrada.id)
        .sort((a, b) => a.fecha.localeCompare(b.fecha))
    : []

  return (
    <section className="main__buscar" id="buscador" aria-labelledby = "titulo-buscador">
      <h2 id = "titulo-buscador">Buscador de Guías</h2>

      <form className="main__buscar--formulario" onSubmit={buscarGuia}>
        <label htmlFor="buscar">Número de Guía:</label>

        <input
          type="text"
          id="buscar"
          name = "numeroGuia"
          placeholder="Indicar número de guía"
          aria-describedby = "ayuda-busqueda"
          value={numeroGuia}
          onChange={(event) => setNumeroGuia(event.target.value)}
        />

        <span id = "ayuda-busqueda" className = "visually-hidden">
          Escribe el número de guía completo y presiona Buscar.
        </span>

        <button type="submit" className="main__buscar--boton">
          Buscar
        </button>
      </form>

      <div className="main__buscar--tabla">
        <table>
          <caption className = "visually-hidden">
            Historial de movimientos de la guía consultada
          </caption>
          <thead>
            <tr>
              <th scope = "col">Fecha</th>
              <th scope = "col">Estado</th>
              <th scope = "col">Origen</th>
              <th scope = "col">Destino</th>
            </tr>
          </thead>

          <tbody>
            {guiaEncontrada && movimientos.length > 0 ? (
              movimientos.map((movement, index) => (
                <tr key={`${movement.id}-${index}`}>
                  <td>{formatearFecha(movement.fecha)}</td>

                  <td className={clasesEstado[movement.estado]}>
                    • {estados[movement.estado]}
                  </td>

                  <td>{guiaEncontrada.origen}</td>
                  <td>{guiaEncontrada.destino}</td>
                </tr>
              ))
            ) : guiaEncontrada ? (
              <tr>
                <td colSpan={4}>
                  No hay movimientos registrados para esta guía.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>

        {mensaje && (
          <p className="main__buscar--mensaje"
             role = "status"
             aria-live = "polite"
             aria-atomic = "true"
          >
            {mensaje}
          </p>
        )}
      </div>
    </section>
  );
}

export default GuideHistory;
