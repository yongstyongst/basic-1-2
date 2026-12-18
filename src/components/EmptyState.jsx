function EmptyState({ message, children }) {
  return (
    <div className="empty-state">
      <h3>표시할 데이터가 없습니다.</h3>
      <p>{message}</p>
      {children}
    </div>
  );
}

export default EmptyState;