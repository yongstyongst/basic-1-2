import { useEffect, useState } from 'react';
import { AuthContext } from './AuthContext';
import { supabase } from '../lib/supabase';

function AuthProvider({ children }) {
  // 인증은 Header/ProtectedRoute/조회 훅에서 공유하므로 전역 Context에 상태를 둔다.
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  // 마운트 후 인증 변경 이벤트를 구독하고 언마운트 시 구독을 정리한다.
  // 구독에서 session/loading 갱신 → Context 소비 컴포넌트의 렌더링에 반영된다.
  useEffect(() => {
    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
        setLoading(false);
      });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        loading
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;