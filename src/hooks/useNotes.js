import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';

const initialState = {
  userId: null,
  notes: [],
  loading: true,
  error: ''
};

// 목록과 학습 대시보드에서 동일한 SELECT/로딩/오류/재시도 로직을 재사용한다.
// 조회 상태를 훅에 캡슐화해 NotesPage와 StudyDashboard는 화면 표시만 담당한다.
// 각 훅 호출의 상태는 독립적으로 유지된다.
export function useNotes() {
  const { user } = useAuth();
  const userId = user?.id;

  const [state, setState] = useState(initialState);
  const [requestId, setRequestId] = useState(0);

  // 마운트 후, userId 또는 requestId 변경 시 실행: 사용자 변경/재시도에 대응한다.
  // 검색어와 필터는 조회한 데이터를 계산하므로 API를 다시 요청하지 않는다.
  useEffect(() => {
    if (!userId) return;

    let active = true;

    async function fetchNotes() {
      try {
        const { data, error } = await supabase
          .from('notes')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (error) throw error;

        if (active) {
          setState({
            userId,
            notes: data ?? [],
            loading: false,
            error: ''
          });
        }
      } catch (error) {
        if (active) {
          setState({
            userId,
            notes: [],
            loading: false,
            error: error.message
          });
        }
      }
    }

    fetchNotes();

    // cleanup: 이전 Effect의 응답이 새 상태를 덮어쓰지 않도록 한다(요청 취소는 아님).
    return () => {
      active = false;
    };
  }, [userId, requestId]);

  function refetch() {
    setState({
      ...initialState,
      userId
    });

    setRequestId((previous) => previous + 1);
  }

  const currentState =
    state.userId === userId ? state : initialState;

  return {
    ...currentState,
    refetch
  };
}