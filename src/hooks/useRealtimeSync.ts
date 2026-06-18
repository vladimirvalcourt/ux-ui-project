import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { RealtimeChannel } from '@supabase/supabase-js';

/**
 * Real-time synchronization hook for Supabase
 * Provides live updates for database changes
 */
export function useRealtimeSync(table: string, userId: string | null) {
  const [channel, setChannel] = useState<RealtimeChannel | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!userId || !table) return;

    // Subscribe to realtime changes
    const subscription = supabase
      .channel(`${table}-${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: table,
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          console.log('Realtime update received:', payload);
          // Trigger re-fetch or update local state
          window.dispatchEvent(new CustomEvent('supabase-update', { 
            detail: { table, payload } 
          }));
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setIsConnected(true);
          console.log(`Subscribed to ${table} realtime updates`);
        } else if (status === 'CHANNEL_ERROR') {
          setIsConnected(false);
          console.error(`Failed to subscribe to ${table}`);
        }
      });

    setChannel(subscription);

    // Cleanup on unmount
    return () => {
      subscription.unsubscribe();
      setIsConnected(false);
    };
  }, [table, userId]);

  return { channel, isConnected };
}

/**
 * Hook for listening to specific record changes
 */
export function useRecordSync(table: string, recordId: string | null) {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!recordId || !table) return;

    const subscription = supabase
      .channel(`${table}-${recordId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: table,
          filter: `id=eq.${recordId}`,
        },
        (payload) => {
          console.log('Record update received:', payload);
          window.dispatchEvent(new CustomEvent('record-update', { 
            detail: { table, recordId, payload } 
          }));
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setIsConnected(true);
        }
      });

    return () => {
      subscription.unsubscribe();
      setIsConnected(false);
    };
  }, [table, recordId]);

  return { isConnected };
}
