import DeleteButton from '../atoms/DeleteButton';
import EditButton from '../atoms/EditButton';
import styles from '@/styles/CrudTableRow.module.css';

const CrudTableRow = ({ insumo, deleteData, setDataToEdit }) => {
  const { id, name, quantity, comments } = insumo;

  return (
    <tr>
      <td className={styles.cell}>{name}</td>
      <td className={styles.cell}>{quantity}</td>
      <td className={styles.cell}>{comments?.trim() ? comments : '—'}</td>
      <td className={styles.cell}>
        <div className={styles.actions}>
          <EditButton onClick={() => setDataToEdit(insumo)} insumoName={name} />
          <DeleteButton onClick={() => deleteData(id)} insumoName={name} />
        </div>
      </td>
    </tr>
  );
};

export default CrudTableRow;
