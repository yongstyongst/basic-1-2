// 제어 컴포넌트: value/error/onChange는 부모 NoteForm이 내려주는 props다.
// 입력값 state는 여기서 중복 보관하지 않고, onChange로 부모의 state 갱신을 요청한다.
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