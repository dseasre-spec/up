import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CategoryKey } from '../constants/colors';

export interface Note {
  id: string;
  title: string;
  body: string;
  category: CategoryKey;
  pinned: boolean;
  createdAt: string; // ISO string
  updatedAt: string;
  notifyAt?: string; // ISO string for scheduled notification
  notificationId?: string;
}

interface NotesContextValue {
  notes: Note[];
  addNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateNote: (id: string, patch: Partial<Note>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  togglePin: (id: string) => Promise<void>;
  notesByCategory: (cat: CategoryKey) => Note[];
  recentNotes: Note[];
  loading: boolean;
}

const NotesContext = createContext<NotesContextValue | null>(null);
const STORAGE_KEY = '@remindy_notes_v1';

export function NotesProvider({ children }: { children: React.ReactNode }) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setNotes(JSON.parse(raw));
      } catch (e) {
        console.error('[NotesContext] load error', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persist = useCallback(async (next: Note[]) => {
    setNotes(next);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const addNote = useCallback(async (data: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const note: Note = { ...data, id: Date.now().toString(), createdAt: now, updatedAt: now };
    await persist([note, ...notes]);
  }, [notes, persist]);

  const updateNote = useCallback(async (id: string, patch: Partial<Note>) => {
    await persist(notes.map(n => n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n));
  }, [notes, persist]);

  const deleteNote = useCallback(async (id: string) => {
    await persist(notes.filter(n => n.id !== id));
  }, [notes, persist]);

  const togglePin = useCallback(async (id: string) => {
    await persist(notes.map(n => n.id === id ? { ...n, pinned: !n.pinned, updatedAt: new Date().toISOString() } : n));
  }, [notes, persist]);

  const notesByCategory = useCallback((cat: CategoryKey) =>
    notes.filter(n => n.category === cat), [notes]);

  const recentNotes = notes.slice(0, 10);

  return (
    <NotesContext.Provider value={{ notes, addNote, updateNote, deleteNote, togglePin, notesByCategory, recentNotes, loading }}>
      {children}
    </NotesContext.Provider>
  );
}

export function useNotes() {
  const ctx = useContext(NotesContext);
  if (!ctx) throw new Error('useNotes must be used inside NotesProvider');
  return ctx;
}
