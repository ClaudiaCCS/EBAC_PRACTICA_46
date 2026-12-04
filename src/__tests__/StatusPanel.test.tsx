
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

import StatusPanel from '../components/StatusPanel/StatusPanel';
import guidesReducer from '../store/guidesSlice';
import type { Guide } from '../types';

const guiasPrueba: Guide[] = [
  {
    id: 1,
    guia: 'HG001',
    origen: 'Tejupilco',
    destino: 'Toluca',
    destinatario: 'Juan Pérez',
    fecha: '2026-11-27',
    estado: 1,
  },
  {
    id: 2,
    guia: 'HG002',
    origen: 'Toluca',
    destino: 'México',
    destinatario: 'Ana López',
    fecha: '2026-11-27',
    estado: 2,
  },
  {
    id: 3,
    guia: 'HG003',
    origen: 'México',
    destino: 'Puebla',
    destinatario: 'Pedro García',
    fecha: '2026-11-27',
    estado: 3,
  },
  {
    id: 4,
    guia: 'HG004',
    origen: 'Puebla',
    destino: 'Tejupilco',
    destinatario: 'María López',
    fecha: '2026-11-27',
    estado: 0,
  },
];

const renderStatusPanel = (guides: Guide[] = []) => {
  const store = configureStore({
    reducer: {
      guides: guidesReducer,
    },
    preloadedState: {
      guides: {
        guides,
        history: [],
      },
    },
  });

  render(
    <Provider store={store}>
      <StatusPanel />
    </Provider>
  );

  return store;
};

describe('Pruebas del componente StatusPanel', () => {

  test('Debe mostrar el título Estado General', () => {
    renderStatusPanel();

    expect(
      screen.getByText('Estado General')
    ).toBeInTheDocument();
  });

  test('Debe mostrar todos los contadores en cero cuando no hay guías', () => {
    renderStatusPanel();

    expect(screen.getByText('TOTAL GUÍAS')).toBeInTheDocument();

    const numeros = screen.getAllByText('0');

    expect(numeros).toHaveLength(5);

    expect(screen.getAllByText('0.00 %')).toHaveLength(4);
  });

  test('Debe calcular correctamente el total de guías', () => {
    renderStatusPanel(guiasPrueba);

    expect(screen.getByText('4')).toBeInTheDocument();
  });

  test('Debe contar correctamente las guías por estado', () => {
    renderStatusPanel(guiasPrueba);

    expect(screen.getByText('PENDIENTES')).toBeInTheDocument();
    expect(screen.getByText('ENTREGADAS')).toBeInTheDocument();
    expect(screen.getByText('EN TRÁNSITO')).toBeInTheDocument();
    expect(screen.getByText('CANCELADAS')).toBeInTheDocument();

    const cantidades = screen.getAllByText('1');

    expect(cantidades).toHaveLength(4);
  });

  test('Debe calcular correctamente los porcentajes', () => {
    renderStatusPanel(guiasPrueba);

    const porcentajes = screen.getAllByText('25.00 %');

    expect(porcentajes).toHaveLength(4);
  });

  test('Debe mostrar correctamente la gráfica circular', () => {
    renderStatusPanel(guiasPrueba);

    const grafica = screen.getByRole('img', {
      name: /Gráfica de estados/,
    });

    expect(grafica).toBeInTheDocument();

    expect(grafica.style.background).toContain('conic-gradient');
  });

  test('Debe calcular los porcentajes cuando existen varias guías del mismo estado', () => {
    const guiasMultiples: Guide[] = [
      ...guiasPrueba,
      {
        id: 5,
        guia: 'HG005',
        origen: 'Tejupilco',
        destino: 'Toluca',
        destinatario: 'Carlos',
        fecha: '2026-11-27',
        estado: 1,
      },
      {
        id: 6,
        guia: 'HG006',
        origen: 'Tejupilco',
        destino: 'México',
        destinatario: 'Laura',
        fecha: '2026-11-27',
        estado: 1,
      },
    ];

    renderStatusPanel(guiasMultiples);

    expect(screen.getByText('6')).toBeInTheDocument();

    expect(screen.getByText('50.00 %')).toBeInTheDocument();
    expect(screen.getAllByText('16.67 %')).toHaveLength(3);
  });

});
