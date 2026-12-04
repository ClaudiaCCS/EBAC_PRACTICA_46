
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

import GuideForm from '../components/GuideForm/GuideForm';
import guidesReducer from '../store/guidesSlice';
import type { Guide } from '../types';
import userEvent from '@testing-library/user-event';

const crearStore = (guides: Guide[] = []) => {
  return configureStore({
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
};

const renderGuideForm = (guides: Guide[] = []) => {
  const store = crearStore(guides);

  render(
    <Provider store={store}>
      <GuideForm />
    </Provider>
  );

  return store;
};

describe('Pruebas del componente GuideForm', () => {

  test('Debe mostrar el formulario de registro', () => {
    renderGuideForm();

    expect(
      screen.getByText('Registro de guías')
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: 'Registrar Guía',
      })
    ).toBeInTheDocument();
  });

  test('Debe mostrar todos los campos del formulario', () => {
    renderGuideForm();

    expect(screen.getByLabelText('Número de Guía:')).toBeInTheDocument();
    expect(screen.getByLabelText('Origen:')).toBeInTheDocument();
    expect(screen.getByLabelText('Destino:')).toBeInTheDocument();
    expect(screen.getByLabelText('Destinatario:')).toBeInTheDocument();
    expect(screen.getByLabelText('Fecha de Creación:')).toBeInTheDocument();
    expect(screen.getByLabelText('Estado Inicial:')).toBeDisabled();
  });

  test('Debe registrar una nueva guía correctamente', () => {
    const store = renderGuideForm();

    fireEvent.change(screen.getByLabelText('Número de Guía:'), {
      target: { value: 'HG123456' },
    });

    fireEvent.change(screen.getByLabelText('Origen:'), {
      target: { value: 'Tejupilco' },
    });

    fireEvent.change(screen.getByLabelText('Destino:'), {
      target: { value: 'Toluca' },
    });

    fireEvent.change(screen.getByLabelText('Destinatario:'), {
      target: { value: 'Juan Pérez' },
    });

    fireEvent.change(screen.getByLabelText('Fecha de Creación:'), {
      target: { value: '2026-11-27' },
    });

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Registrar Guía',
      })
    );

    const state = store.getState().guides;

    expect(state.guides).toHaveLength(1);
    expect(state.guides[0].guia).toBe('HG123456');
    expect(state.guides[0].origen).toBe('Tejupilco');
    expect(state.guides[0].destino).toBe('Toluca');
    expect(state.guides[0].destinatario).toBe('Juan Pérez');
    expect(state.guides[0].estado).toBe(1);

    expect(state.history).toHaveLength(1);
    expect(state.history[0].estado).toBe(1);

    expect(
      screen.getByText('¡Registro creado correctamente!')
    ).toBeInTheDocument();
  });

  test('Debe limpiar el formulario después del registro', () => {
    renderGuideForm();

    fireEvent.change(screen.getByLabelText('Número de Guía:'), {
      target: { value: 'HG123456' },
    });

    fireEvent.change(screen.getByLabelText('Origen:'), {
      target: { value: 'Tejupilco' },
    });

    fireEvent.change(screen.getByLabelText('Destino:'), {
      target: { value: 'Toluca' },
    });

    fireEvent.change(screen.getByLabelText('Destinatario:'), {
      target: { value: 'Juan Pérez' },
    });

    fireEvent.change(screen.getByLabelText('Fecha de Creación:'), {
      target: { value: '2026-11-27' },
    });

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Registrar Guía',
      })
    );

    expect(screen.getByLabelText('Número de Guía:')).toHaveValue('');
    expect(screen.getByLabelText('Origen:')).toHaveValue('');
    expect(screen.getByLabelText('Destino:')).toHaveValue('');
    expect(screen.getByLabelText('Destinatario:')).toHaveValue('');
  });

  test('No debe registrar una guía duplicada', () => {
    const guiaExistente: Guide = {
      id: 1,
      guia: 'HG123456',
      origen: 'Tejupilco',
      destino: 'Toluca',
      destinatario: 'Juan Pérez',
      fecha: '2026-11-27',
      estado: 1,
    };

    const store = renderGuideForm([guiaExistente]);

    fireEvent.change(screen.getByLabelText('Número de Guía:'), {
      target: { value: 'hg123456' },
    });

    fireEvent.change(screen.getByLabelText('Origen:'), {
      target: { value: 'México' },
    });

    fireEvent.change(screen.getByLabelText('Destino:'), {
      target: { value: 'Puebla' },
    });

    fireEvent.change(screen.getByLabelText('Destinatario:'), {
      target: { value: 'María López' },
    });

    fireEvent.change(screen.getByLabelText('Fecha de Creación:'), {
      target: { value: '2026-11-28' },
    });

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Registrar Guía',
      })
    );

    expect(
      screen.getByText('La guía hg123456 ya existe.')
    ).toBeInTheDocument();

    expect(store.getState().guides.guides).toHaveLength(1);
  });

  test('Debe mostrar el estado inicial Pendiente', () => {
    renderGuideForm();

    expect(
      screen.getByLabelText('Estado Inicial:')
    ).toHaveValue('1');
  });

  test('Debe ocultar el mensaje después de cinco segundos', async () => {
    jest.useFakeTimers();

    try {
      renderGuideForm();

      const formulario = screen.getByRole('button', {
        name: 'Registrar Guía',
      });

      fireEvent.click(formulario);

      // El navegador puede impedir el envío por los campos required.
      // Para esta prueba generamos un mensaje mediante un registro válido.
      fireEvent.change(screen.getByLabelText('Número de Guía:'), {
        target: { value: 'HG654321' },
      });

      fireEvent.change(screen.getByLabelText('Origen:'), {
        target: { value: 'Tejupilco' },
      });

      fireEvent.change(screen.getByLabelText('Destino:'), {
        target: { value: 'Toluca' },
      });

      fireEvent.change(screen.getByLabelText('Destinatario:'), {
        target: { value: 'Ana López' },
      });

      fireEvent.change(screen.getByLabelText('Fecha de Creación:'), {
        target: { value: '2026-11-27' },
      });

      fireEvent.click(formulario);

      expect(
        screen.getByText('¡Registro creado correctamente!')
      ).toBeInTheDocument();

      jest.advanceTimersByTime(5000);

      await waitFor(() => {
        expect(
          screen.queryByText('¡Registro creado correctamente!')
        ).not.toBeInTheDocument();
      });
    } finally {
      jest.useRealTimers();
    }
  });

    test('Debe mostrar un mensaje de error si faltan campos obligatorios', async () => {
    const user = userEvent.setup();

    renderGuideForm();

    const numeroGuia = screen.getByLabelText(/Número de Guía/i);

    await user.type(numeroGuia, 'HG100');


    const formulario = screen.getByRole('button', {
        name: /Registrar Guía/i,
    });

    // Deshabilitamos temporalmente la validación nativa del navegador
    // para comprobar la validación implementada en React.
    const form = screen.getByRole('textbox', {
        name: /Número de Guía/i,
    }).closest('form');

    form?.setAttribute('novalidate', '');

    await user.click(formulario);

    expect(
        await screen.findByText('Todos los campos son obligatorios.')
    ).toBeInTheDocument();
    });

});
