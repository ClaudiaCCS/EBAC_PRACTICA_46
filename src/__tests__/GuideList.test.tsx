
import { render, screen, fireEvent, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

import GuideList from '../components/GuideList/GuideList';
import guidesReducer from '../store/guidesSlice';
import type { Guide, HistoryEntry } from '../types';

const guiaPrueba: Guide = {
  id: 1,
  guia: 'HG123456',
  origen: 'Tejupilco',
  destino: 'Toluca',
  destinatario: 'Juan Pérez',
  fecha: '2026-11-27',
  estado: 1,
};

const historialPrueba: HistoryEntry[] = [
  {
    id: 1,
    guia: 'HG123456',
    fecha: '2026-11-27',
    estado: 1,
  },
];

const crearStore = (
  guides: Guide[] = [],
  history: HistoryEntry[] = []
) => {
  return configureStore({
    reducer: {
      guides: guidesReducer,
    },
    preloadedState: {
      guides: {
        guides,
        history,
      },
    },
  });
};

const renderGuideList = (
  guides: Guide[] = [],
  history: HistoryEntry[] = []
) => {
  const store = crearStore(guides, history);

  render(
    <Provider store={store}>
      <GuideList />
    </Provider>
  );

  return store;
};

describe('Pruebas del componente GuideList', () => {

  test('Debe mostrar el título de la lista', () => {
    renderGuideList();

    expect(
      screen.getByText('Lista de Guías')
    ).toBeInTheDocument();
  });

  test('Debe mostrar un mensaje cuando no existen guías', () => {
    renderGuideList();

    expect(
      screen.getByText('No hay guías registradas.')
    ).toBeInTheDocument();
  });

  test('Debe mostrar correctamente las guías registradas', () => {
    renderGuideList([guiaPrueba], historialPrueba);

    expect(screen.getByText('HG123456')).toBeInTheDocument();
    expect(screen.getByText('Pendiente')).toBeInTheDocument();
    expect(screen.getByText('Tejupilco')).toBeInTheDocument();
    expect(screen.getByText('Toluca')).toBeInTheDocument();
    expect(screen.getByText('27/11/2026')).toBeInTheDocument();
  });

  test('Debe abrir el modal de actualización', () => {
    renderGuideList([guiaPrueba], historialPrueba);

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Actualizar estado de HG123456',
      })
    );

    expect(
      screen.getByRole('dialog', {
        name: 'Actualizar estado',
      })
    ).toBeInTheDocument();
  });

  test('Debe mostrar solamente las opciones permitidas', () => {
    renderGuideList([guiaPrueba], historialPrueba);

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Actualizar estado de HG123456',
      })
    );

    const selector = screen.getByLabelText('Estado:');

    expect(
      within(selector).getByRole('option', {
        name: 'En tránsito',
      })
    ).toBeInTheDocument();

    expect(
      within(selector).getByRole('option', {
        name: 'Cancelar',
      })
    ).toBeInTheDocument();

    expect(
      within(selector).queryByRole('option', {
        name: 'Entregada',
      })
    ).not.toBeInTheDocument();
  });

  test('Debe guardar los cambios y actualizar el historial', () => {
    const store = renderGuideList(
      [guiaPrueba],
      historialPrueba
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Actualizar estado de HG123456',
      })
    );

    fireEvent.change(
      screen.getByLabelText('Estado:'),
      { target: { value: '2' } }
    );

    fireEvent.change(
      screen.getByLabelText('Fecha de actualización:'),
      { target: { value: '2026-11-28' } }
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Guardar cambios',
      })
    );

    const state = store.getState().guides;

    expect(state.guides[0].estado).toBe(2);
    expect(state.guides[0].fecha).toBe('2026-11-28');
    expect(state.history).toHaveLength(2);
    expect(state.history[1].estado).toBe(2);

    expect(
      screen.queryByRole('dialog')
    ).not.toBeInTheDocument();
  });

  test('Debe mostrar el historial de movimientos', () => {
    const historialCompleto: HistoryEntry[] = [
      ...historialPrueba,
      {
        id: 1,
        guia: 'HG123456',
        fecha: '2026-11-28',
        estado: 2,
      },
    ];

    renderGuideList([{
      ...guiaPrueba,
      estado: 2,
      fecha: '2026-11-28',
    }], historialCompleto);

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Ver historial de HG123456',
      })
    );

    expect(
      screen.getByRole('dialog', {
        name: 'Historial de guía',
      })
    ).toBeInTheDocument();

    const dialog = screen.getByRole('dialog');

    expect(
    within(dialog).getByRole('cell', {
        name: /Pendiente/,
    })
    ).toBeInTheDocument();

    expect(
    within(dialog).getByRole('cell', {
        name: /En tránsito/,
    })
    ).toBeInTheDocument();
  });


    test('Debe mostrar un mensaje cuando la guía no tiene movimientos en el historial', () => {
    renderGuideList([guiaPrueba], []);

    fireEvent.click(
        screen.getByRole('button', {
        name: 'Ver historial de HG123456',
        })
    );

    const dialog = screen.getByRole('dialog', {
        name: 'Historial de guía',
    });

    expect(
        within(dialog).getByText('No hay movimientos registrados.')
    ).toBeInTheDocument();
    });


  test('No debe permitir actualizar guías entregadas o canceladas', () => {
    const guiasFinalizadas: Guide[] = [
      { ...guiaPrueba, id: 1, estado: 3 },
      { ...guiaPrueba, id: 2, guia: 'HG789012', estado: 0 },
    ];

    renderGuideList(guiasFinalizadas, []);

    expect(
      screen.getByRole('button', {
        name: 'Actualizar estado de HG123456',
      })
    ).toBeDisabled();

    expect(
      screen.getByRole('button', {
        name: 'Actualizar estado de HG789012',
      })
    ).toBeDisabled();
  });


    test('Debe mostrar un estado desconocido cuando la guía tiene un estado no definido', () => {
    const guiaDesconocida: Guide = {
        ...guiaPrueba,
        estado: 5,
    };

    renderGuideList([guiaDesconocida], []);

    expect(screen.getByText('Desconocido')).toBeInTheDocument();
    });

    test('Debe conservar la fecha cuando no tiene el formato esperado', () => {
    const guiaFecha: Guide = {
        ...guiaPrueba,
        fecha: 'Fecha desconocida',
    };

    renderGuideList([guiaFecha], []);

    expect(screen.getByText('Fecha desconocida')).toBeInTheDocument();
    });

    test('Debe cerrar el modal de actualización al pulsar la X', () => {
    renderGuideList([guiaPrueba], historialPrueba);

    fireEvent.click(
        screen.getByRole('button', {
        name: 'Actualizar estado de HG123456',
        })
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.click(
        screen.getByRole('button', {
        name: 'Cerrar ventana',
        })
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });


    test('Debe cerrar el modal de actualización mediante el botón Cerrar', () => {
    renderGuideList([guiaPrueba], historialPrueba);

    fireEvent.click(
        screen.getByRole('button', {
        name: 'Actualizar estado de HG123456',
        })
    );

    fireEvent.click(
        screen.getByRole('button', {
        name: 'Cerrar',
        })
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });


    test('Debe cerrar el modal de historial al pulsar la X', () => {
    renderGuideList([guiaPrueba], historialPrueba);

    fireEvent.click(
        screen.getByRole('button', {
        name: 'Ver historial de HG123456',
        })
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.click(
        screen.getByRole('button', {
        name: 'Cerrar ventana',
        })
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    test('Debe cerrar el modal de historial mediante el botón Cerrar', () => {
    renderGuideList([guiaPrueba], historialPrueba);

    fireEvent.click(
        screen.getByRole('button', {
        name: 'Ver historial de HG123456',
        })
    );

    fireEvent.click(
        screen.getByRole('button', {
        name: 'Cerrar',
        })
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    
    test('Debe mostrar los valores alternativos cuando el historial contiene un estado desconocido', () => {
    const guiaDesconocida: Guide = {
        ...guiaPrueba,
        estado: 5,
    };

    const historialDesconocido: HistoryEntry[] = [
        {
        id: 1,
        guia: 'HG123456',
        fecha: '2026-11-27',
        estado: 5,
        },
    ];

    renderGuideList([guiaDesconocida], historialDesconocido);

    fireEvent.click(
        screen.getByRole('button', {
        name: 'Ver historial de HG123456',
        })
    );

    const dialog = screen.getByRole('dialog');

    expect(
    within(dialog).getByText('Desconocido')
    ).toBeInTheDocument();

    expect(
    within(dialog).getByText('• Desconocido')
    ).toBeInTheDocument();

    expect(
        dialog.querySelector('img[src="/img/icono_pendiente.png"]')
    ).toBeInTheDocument();
    });


    test('Debe cerrar el modal de actualización al abrir el historial', () => {
    renderGuideList([guiaPrueba], historialPrueba);

    // Abrir el modal de actualización
    fireEvent.click(
        screen.getByRole('button', {
        name: 'Actualizar estado de HG123456',
        })
    );

    expect(
        screen.getByRole('dialog', {
        name: 'Actualizar estado',
        })
    ).toBeInTheDocument();

    // Abrir el historial
    fireEvent.click(
        screen.getByRole('button', {
        name: 'Ver historial de HG123456',
        })
    );

    // El modal de actualización debe cerrarse
    expect(
        screen.queryByRole('dialog', {
        name: 'Actualizar estado',
        })
    ).not.toBeInTheDocument();

    // El modal del historial debe estar abierto
    expect(
        screen.getByRole('dialog', {
        name: 'Historial de guía',
        })
    ).toBeInTheDocument();
    });



});
