import { useQuery } from '@tanstack/react-query';
import { roomApi } from '../services/roomApi.js';
import { useRoomStore } from '../store/roomStore.js';

export function useRoom(roomId) {
  const applySnapshot = useRoomStore((s) => s.applySnapshot);

  return useQuery({
    queryKey: ['room-state', roomId],
    queryFn: async () => {
      const data = await roomApi.getState(roomId);
      applySnapshot(data);
      return data;
    },
    enabled: Boolean(roomId),
    refetchOnWindowFocus: false,
  });
}

