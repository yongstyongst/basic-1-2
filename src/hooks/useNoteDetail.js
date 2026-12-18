import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';

const initialState = {
  key: null,
  note: null,
  loading: true,
  error: ''
};

// 상세/수정 페이지에서 단일 오답의 조회, 로딩, 실패, 재시도를 공통화한다.
// useNotes의 전체 목록 조회와 달리 id·userId를 기준으로 하나의 오답만 가져온다.
// UI와 조회 책임을 분리하고 key 비교로 사용자/오답 전환 시 이전 결과 표시를 막는다.
export function useNoteDetail(id) {
  const { user } = useAuth();
  const userId = user?.id;

  const key = `${userId}:${id}`;

  const [state, setState] = useState(initialState);
  const [requestId, setRequestId] = useState(0);

  // 최초 렌더 후 id/userId/key/requestId가 변경되면 조회한다.
  // 상세 경로 변경이나 refetch에 대응하며 cleanup은 이전 응답의 state 반영을 차단한다.
  useEffect(() => {
    if (!id || !userId) return;

    let active = true;

    async function fetchNote() {
      try {
        const { data, error } = await supabase
          .from('notes')
          .select('*')
          .eq('id', id)
          .eq('user_id', userId)
          .maybeSingle();

        if (error) throw error;

        if (active) {
          setState({
            key,
            note: data,
            loading: false,
            error: ''
          });
        }
      } catch (error) {
        if (active) {
          setState({
            key,
            note: null,
            loading: false,
            error: error.message
          });
        }
      }
    }

    fetchNote();

    return () => {
      active = false;
    };
  }, [id, userId, key, requestId]);

  function refetch() {
    setState({ ...initialState, key });
    setRequestId((previous) => previous + 1);
  }

  const currentState =
    state.key === key ? state : initialState;

  return {
    ...currentState,
    refetch
  };
}