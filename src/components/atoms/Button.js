import styles from '@/styles/Button.module.css';

const Button = ({ label, onClick, variant = 'default', disabled = false, ariaLabel }) => {
  return (
    <button
      type="button"
      className={`${styles.button} ${styles[variant] || ''}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
    >
      {label}
    </button>
  );
};

export default Button;
