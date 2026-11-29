import { create } from 'zustand';
import type { StatusWithMeta } from '../types/status';

interface StatusState {
  statuses: StatusWithMeta[];
  selectedStatus: StatusWithMeta | null;
  currentStatusIndex: number;
  loading: boolean;
  error: string | null;
  setStatuses: (statuses: StatusWithMeta[]) => void;
  setSelectedStatus: (status: StatusWithMeta | null) => void;
  setCurrentStatusIndex: (index: number) => void;
  addStatus: (status: StatusWithMeta) => void;
  removeStatus: (statusId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useStatusStore = create<StatusState>((set) => ({
  statuses: [],
  selectedStatus: null,
  currentStatusIndex: 0,
  loading: false,
  error: null,
  setStatuses: (statuses) => set({ statuses }),
  setSelectedStatus: (status) => set({ selectedStatus: status }),
  setCurrentStatusIndex: (index) => set({ currentStatusIndex: index }),
  addStatus: (status) => {
    set((state) => ({
      statuses: [status, ...state.statuses],
    }));
  },
  removeStatus: (statusId) => {
    set((state) => ({
      statuses: state.statuses.filter((s) => s.id !== statusId),
    }));
  },
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}));
