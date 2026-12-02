import Button from './Button';

const EditButton = ({ onClick, disabled = false, insumoName }) => {
  return (
    <Button
      label="Editar"
      onClick={onClick}
      variant="edit"
      disabled={disabled}
      ariaLabel={insumoName ? `Editar ${insumoName}` : 'Editar insumo'}
    />
  );
};

export default EditButton;
