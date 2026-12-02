import { useEffect, useRef, useState } from 'react';
import styles from '@/styles/CrudForm.module.css';
import { INSUMO_LIMITS, normalizeInsumo, validateInsumo } from '@/utils/validation';

const initialForm = {
  name: '',
  quantity: '',
  comments: '',
  id: null,
};

const CrudForm = ({
  createData,
  updateData,
  dataToEdit,
  setDataToEdit,
  solicitante,
  setSolicitante,
  matricula,
  setMatricula,
}) => {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const sectionRef = useRef(null);

  const isEditing = form.id !== null && form.id !== undefined;

  useEffect(() => {
    if (dataToEdit) {
      setForm({
        id: dataToEdit.id,
        name: dataToEdit.name ?? '',
        quantity: String(dataToEdit.quantity ?? ''),
        comments: dataToEdit.comments ?? '',
      });
      setError('');
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      setForm(initialForm);
    }
  }, [dataToEdit]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleReset = () => {
    setForm(initialForm);
    setError('');
    setDataToEdit(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    const validationError = validateInsumo(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);

    try {
      const saved = isEditing
        ? await updateData(normalizeInsumo(form, form.id))
        : await createData(normalizeInsumo(form));

      // Solo limpiamos si el guardado fue exitoso.
      if (saved) handleReset();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className={styles.section} ref={sectionRef} aria-labelledby="form-title">
      <h2 id="form-title" className={styles.title}>
        {isEditing ? 'Editar insumo' : 'Insumo faltante'}
      </h2>

      <div className={styles.solicitanteGroup}>
        <div className={styles.solicitanteLabel}>
          Responsable de la solicitud
        </div>
        <div className={styles.solicitanteFields}>
          <div className={styles.field}>
            <label htmlFor="solicitante" className={styles.label}>
              Nombre del Enfermero/a
            </label>
            <input
              id="solicitante"
              type="text"
              name="solicitante"
              placeholder="Nombre y apellido"
              onChange={(event) => setSolicitante(event.target.value)}
              value={solicitante}
              maxLength={200}
              className={`${styles.input} ${styles['input--short']}`}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="matricula" className={styles.label}>
              Matrícula
            </label>
            <input
              id="matricula"
              type="text"
              name="matricula"
              placeholder="Nº de matrícula"
              onChange={(event) => setMatricula(event.target.value)}
              value={matricula}
              maxLength={50}
              className={`${styles.input} ${styles['input--short']}`}
            />
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className={styles.form}
        aria-busy={submitting}
        aria-describedby={error ? 'form-error' : undefined}
      >
        <div className={styles.field}>
          <label htmlFor="name" className={styles.label}>
            Nombre del insumo
          </label>
          <input
            id="name"
            type="text"
            name="name"
            placeholder="Ej. Gasas estériles"
            onChange={handleChange}
            value={form.name}
            maxLength={INSUMO_LIMITS.nameMax}
            required
            autoComplete="off"
            className={styles.input}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="quantity" className={styles.label}>
            Cantidad
          </label>
          <input
            id="quantity"
            type="number"
            name="quantity"
            placeholder="0"
            onChange={handleChange}
            value={form.quantity}
            min="1"
            max={INSUMO_LIMITS.quantityMax}
            step="1"
            inputMode="numeric"
            className={styles.input}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="comments" className={styles.label}>
            Detalles (obligatorio)
          </label>
          <input
            id="comments"
            type="text"
            name="comments"
            placeholder="Turno, prioridad, observaciones..."
            onChange={handleChange}
            value={form.comments}
            maxLength={INSUMO_LIMITS.commentsMax}
            className={styles.input}
          />
        </div>

        <button
          type="submit"
          disabled={submitting || !form.name.trim() || !form.quantity}
          className={`${styles.button} ${styles.submit}`}
        >
          {submitting ? 'Guardando...' : isEditing ? 'Actualizar' : 'Insertar'}
        </button>

        <button
          type="button"
          onClick={handleReset}
          disabled={submitting}
          className={`${styles.button} ${styles.reset}`}
        >
          Limpiar
        </button>
      </form>

      {error && (
        <p id="form-error" role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </section>
  );
};

export default CrudForm;
