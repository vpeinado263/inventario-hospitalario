import Button from './Button';

const DeleteButton = ({ onClick, disabled = false, insumoName }) => {
  return (
    <Button
      label="Eliminar"
      onClick={onClick}
      variant="delete"
      disabled={disabled}
      ariaLabel={insumoName ? `Eliminar ${insumoName}` : 'Eliminar insumo'}
    />
  );
};

export default DeleteButton;
