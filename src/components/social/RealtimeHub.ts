import { supabase, isSupabaseConfigured } from '../../services/supabaseClient';

export interface RoomEvent {
  type: string;
  payload: Record<string, unknown>;
  senderId: string;
}

/**
 * 统一实时房间通道：
 * 1. 若已配置 Supabase，则走 Supabase Realtime Broadcast
 * 2. 否则优雅降级为浏览器 BroadcastChannel（支持本机多窗口实时联机）
 */
export function subscribeRoom(
  roomCode: string,
  onEvent: (event: RoomEvent) => void
): { send: (event: RoomEvent) => void; close: () => void } {
  const channelName = `fq-room-${roomCode}`;

  if (isSupabaseConfigured && supabase) {
    const channel = supabase.channel(channelName);
    channel
      .on('broadcast', { event: 'room_event' }, ({ payload }) => {
        onEvent(payload as RoomEvent);
      })
      .subscribe();

    return {
      send: (event: RoomEvent) => {
        channel.send({
          type: 'broadcast',
          event: 'room_event',
          payload: event,
        });
      },
      close: () => {
        supabase?.removeChannel(channel);
      },
    };
  }

  // 本地演示模式：BroadcastChannel 实时同步
  const bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(channelName) : null;
  if (bc) {
    bc.onmessage = (e) => {
      onEvent(e.data as RoomEvent);
    };
  }
  return {
    send: (event: RoomEvent) => {
      bc?.postMessage(event);
    },
    close: () => {
      bc?.close();
    },
  };
}
