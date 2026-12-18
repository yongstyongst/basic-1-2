function Input({
  id,
  label,
  value,
  onChange,
  error,
  required = false,
  multiline = false
}) {
  const fieldProps = {
    id,
    name: id,
    value,
    onChange,
    required,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? `${id}-error` : undefined
  };

  return (
    <div className="form-group">
      <label htmlFor={id}>
        {label} {required && '*'}
      </label>

      {multiline ? (
        <textarea {...fieldProps} rows={4} />
      ) : (
        <input {...fieldProps} type="text" />
      )}

      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

export default Input;