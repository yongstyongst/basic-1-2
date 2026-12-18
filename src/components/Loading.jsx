function Loading({ message = '불러오는 중입니다.' }) {
  return (
    <div className="loading" role="status">
      <p>{message}</p>
    </div>
  );
}

export default Loading;
