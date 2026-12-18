import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';

const initialState = {
  key: null,
  note: null,
  loading: true,
  error: ''
};

export function useNoteDetail(id) {
  const { user } = useAuth();
  const userId = user?.id;

  const key = `${userId}:${id}`;

  const [state, setState] = useState(initialState);
  const [requestId, setRequestId] = useState(0);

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