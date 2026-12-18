import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';

const initialState = {
  userId: null,
  notes: [],
  loading: true,
  error: ''
};

export function useNotes() {
  const { user } = useAuth();
  const userId = user?.id;

  const [state, setState] = useState(initialState);
  const [requestId, setRequestId] = useState(0);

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