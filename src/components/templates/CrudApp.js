import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { toast } from 'sonner';

import CrudForm from '../organisms/CrudForm';
import CrudTable from '../organisms/CrudTable';
import api, { getApiErrorMessage } from '@/lib/api';
import { normalizeInsumo, validateInsumo } from '@/utils/validation';
import styles from '@/styles/CrudApp.module.css';

const CrudApp = () => {
  const [db, setDb] = useState([]);
  const [dataToEdit, setDataToEdit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [solicitante, setSolicitante] = useState('');
  const [matricula, setMatricula] = useState('');

  const readData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const { data } = await api.get('/insumos');
      setDb(Array.isArray(data) ? data : []);
    } catch (requestError) {
      const message = getApiErrorMessage(requestError, 'No se pudo cargar la lista de insumos.');
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  const createData = async (data) => {
    const validationError = validateInsumo(data);
    if (validationError) {
      toast.warning(validationError);
      return false;
    }

    const toastId = toast.loading('Guardando insumo...');

    try {
      const res = await api.post('/insumos', normalizeInsumo(data));
      if (!res.data?.id) {
        toast.error('El servidor devolvió una respuesta inválida.', { id: toastId });
        return false;
      }
      setDb((prev) => [res.data, ...prev]);

      toast.success(`✓ "${res.data.name}" agregado`, { id: toastId });
      return true;
    } catch (requestError) {
      toast.error(getApiErrorMessage(requestError, 'Error al guardar.'), {
        id: toastId,
      });
      return false;
    }
  };

  const updateData = async (data) => {
    const validationError = validateInsumo(data);
    if (validationError) {
      toast.warning(validationError);
      return false;
    }

    if (data.id === null || data.id === undefined) {
      toast.error('No se pudo identificar el insumo a actualizar.');
      return false;
    }

    const toastId = toast.loading('Actualizando...');

    try {
      const res = await api.put(`/insumos/${data.id}`, normalizeInsumo(data, data.id));
      if (!res.data?.id) {
        toast.error('El servidor devolvió una respuesta inválida.', { id: toastId });
        return false;
      }

      setDb((prev) => prev.map((item) => (item.id === res.data.id ? res.data : item)));

      toast.success(`✓ "${res.data.name}" actualizado`, { id: toastId });
      return true;
    } catch (requestError) {
      toast.error(getApiErrorMessage(requestError, 'Error al actualizar.'), {
        id: toastId,
      });
      return false;
    }
  };

  const deleteData = async (id) => {
    const insumoAEliminar = db.find((item) => item.id === id);

    const confirmar = window.confirm(`¿Eliminar "${insumoAEliminar?.name || 'este insumo'}"?`);

    if (!confirmar) return;

    const toastId = toast.loading('Eliminando...');

    try {
      await api.delete(`/insumos/${id}`);
      setDb((prev) => prev.filter((item) => item.id !== id));

      toast.success(`✓ "${insumoAEliminar?.name || 'Insumo'}" eliminado`, {
        id: toastId,
      });
    } catch (requestError) {
      if (requestError.response?.status === 404) {
        setDb((prev) => prev.filter((item) => item.id !== id));
        toast.info('El insumo ya no existía.', { id: toastId });
        return;
      }

      toast.error(getApiErrorMessage(requestError, 'Error al eliminar.'), {
        id: toastId,
      });
    }
  };

  useEffect(() => {
    readData();
  }, [readData]);

  return (
    <main className={styles.container}>
      <header className={styles.header}>
        <Image
          src="/Agile-Nurshing.png"
          alt=""
          width={56}
          height={56}
          className={styles.logo}
          priority
        />
        <div>
          <h1 className={styles.title}>Inventario de turno</h1>
          <p className={styles.subtitle}>Registro de insumos faltantes de enfermería</p>
        </div>
      </header>

      <CrudForm
        createData={createData}
        updateData={updateData}
        dataToEdit={dataToEdit}
        setDataToEdit={setDataToEdit}
        solicitante={solicitante}
        setSolicitante={setSolicitante}
        matricula={matricula}
        setMatricula={setMatricula}
      />

      <CrudTable
        data={db}
        loading={loading}
        error={error}
        onRetry={readData}
        deleteData={deleteData}
        setDataToEdit={setDataToEdit}
        solicitante={solicitante}
        matricula={matricula}
      />
    </main>
  );
};

export default CrudApp;
