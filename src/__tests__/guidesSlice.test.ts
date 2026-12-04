
import guidesReducer, {
  addGuide,
  updateGuideStatus,
} from '../store/guidesSlice';

import type { Guide } from '../types';

describe('Pruebas del guidesSlice', () => {

  const initialState = {
    guides: [],
    history: [],
  };

  const newGuide: Omit<Guide, 'id'> = {
    guia: 'HG123456',
    origen: 'Tejupilco',
    destino: 'Toluca',
    destinatario: 'Juan Pérez',
    fecha: '2026-11-27',
    estado: 1,
  };

  test('Debe iniciar con listas vacías', () => {
    const state = guidesReducer(undefined, {
      type: 'unknown',
    });

    expect(state.guides).toEqual([]);
    expect(state.history).toEqual([]);
  });

  test('Debe agregar una nueva guía correctamente', () => {
    const state = guidesReducer(
      initialState,
      addGuide(newGuide)
    );

    expect(state.guides).toHaveLength(1);
    expect(state.guides[0].guia).toBe('HG123456');
    expect(state.guides[0].id).toBe(1);
  });

  test('Debe registrar el estado inicial en el historial', () => {
    const state = guidesReducer(
      initialState,
      addGuide(newGuide)
    );

    expect(state.history).toHaveLength(1);
    expect(state.history[0].guia).toBe('HG123456');
    expect(state.history[0].estado).toBe(1);
  });

  test('No debe agregar una guía duplicada', () => {
    const stateWithGuide = guidesReducer(
      initialState,
      addGuide(newGuide)
    );

    const finalState = guidesReducer(
      stateWithGuide,
      addGuide({
        ...newGuide,
        guia: ' hg123456 ',
      })
    );

    expect(finalState.guides).toHaveLength(1);
    expect(finalState.history).toHaveLength(1);
  });

  test('Debe actualizar el estado de una guía', () => {
    const stateWithGuide = guidesReducer(
      initialState,
      addGuide(newGuide)
    );

    const finalState = guidesReducer(
      stateWithGuide,
      updateGuideStatus({
        id: 1,
        estado: 2,
        fecha: '2026-11-28',
      })
    );

    expect(finalState.guides[0].estado).toBe(2);
    expect(finalState.guides[0].fecha).toBe('2026-11-28');
    expect(finalState.history).toHaveLength(2);
    expect(finalState.history[1].estado).toBe(2);
  });


test('Debe permitir cancelar una guía pendiente', () => {
  const state = guidesReducer(
    initialState,
    addGuide(newGuide)
  );

  const finalState = guidesReducer(
    state,
    updateGuideStatus({
      id: 1,
      estado: 0,
      fecha: '2026-11-28',
    })
  );

  expect(finalState.guides[0].estado).toBe(0);
  expect(finalState.history).toHaveLength(2);
});

test('No debe permitir pasar de pendiente a entregada', () => {
  const state = guidesReducer(
    initialState,
    addGuide(newGuide)
  );

  const finalState = guidesReducer(
    state,
    updateGuideStatus({
      id: 1,
      estado: 3,
      fecha: '2026-11-28',
    })
  );

  expect(finalState.guides[0].estado).toBe(1);
  expect(finalState.history).toHaveLength(1);
});

test('No debe permitir modificar una guía entregada', () => {
  let state = guidesReducer(
    initialState,
    addGuide(newGuide)
  );

  state = guidesReducer(
    state,
    updateGuideStatus({
      id: 1,
      estado: 2,
      fecha: '2026-11-28',
    })
  );

  state = guidesReducer(
    state,
    updateGuideStatus({
      id: 1,
      estado: 3,
      fecha: '2026-11-29',
    })
  );

  const finalState = guidesReducer(
    state,
    updateGuideStatus({
      id: 1,
      estado: 0,
      fecha: '2026-11-30',
    })
  );

  expect(finalState.guides[0].estado).toBe(3);
  expect(finalState.history).toHaveLength(3);
});

test('No debe permitir modificar una guía cancelada', () => {
  const state = guidesReducer(
    initialState,
    addGuide(newGuide)
  );

  const cancelledState = guidesReducer(
    state,
    updateGuideStatus({
      id: 1,
      estado: 0,
      fecha: '2026-11-28',
    })
  );

  const finalState = guidesReducer(
    cancelledState,
    updateGuideStatus({
      id: 1,
      estado: 2,
      fecha: '2026-11-29',
    })
  );

  expect(finalState.guides[0].estado).toBe(0);
  expect(finalState.history).toHaveLength(2);
});

test('Debe generar un nuevo ID consecutivo al registrar otra guía', () => {
  const guia1 = {
    guia: 'HG001',
    origen: 'Tejupilco',
    destino: 'Toluca',
    destinatario: 'Juan Pérez',
    fecha: '2026-11-27',
    estado: 1,
  };

  const guia2 = {
    guia: 'HG002',
    origen: 'Toluca',
    destino: 'México',
    destinatario: 'Ana López',
    fecha: '2026-11-27',
    estado: 1,
  };

  let state = guidesReducer(undefined, addGuide(guia1));
  state = guidesReducer(state, addGuide(guia2));

  expect(state.guides).toHaveLength(2);
  expect(state.guides[0].id).toBe(1);
  expect(state.guides[1].id).toBe(2);
});


});
