function ErrorState({ message, onRetry }) {
  return (
    <div className="error-state" role="alert">
      <h3>오류가 발생했습니다.</h3>
      <p>{message}</p>

      {onRetry && (
        <button onClick={onRetry}>
          다시 시도
        </button>
      )}
    </div>
  );
}

export default ErrorState;
