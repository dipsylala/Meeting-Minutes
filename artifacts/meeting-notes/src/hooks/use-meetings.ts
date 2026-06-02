import { useState, useEffect, useCallback } from 'react';

export interface AgendaItem {
  id: string;
  title: string;
  notes?: string;
  duration?: number;
}

export interface Decision {
  id: string;
  text: string;
  madeBy?: string;
}

export interface ActionItem {
  id: string;
  task: string;
  assignee?: string;
  dueDate?: string;
  completed: boolean;
}

export interface Meeting {
  id: string;
  title: string;
  date: string;
  attendees: string[];
  agendaItems: AgendaItem[];
  decisions: Decision[];
  actionItems: ActionItem[];
  createdAt: string;
}

const STORAGE_KEY = 'meeting-notes-data';

export function useMeetings() {
  const [meetings, setMeetings] = useState<Meeting[]>(() => {
    try {
      const item = window.localStorage.getItem(STORAGE_KEY);
      return item ? JSON.parse(item) : [];
    } catch (error) {
      console.error('Error reading from localStorage', error);
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(meetings));
    } catch (error) {
      console.error('Error writing to localStorage', error);
    }
  }, [meetings]);

  const addMeeting = useCallback((meeting: Omit<Meeting, 'id' | 'createdAt' | 'agendaItems' | 'decisions' | 'actionItems'>) => {
    const newMeeting: Meeting = {
      ...meeting,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      agendaItems: [],
      decisions: [],
      actionItems: []
    };
    setMeetings(prev => [newMeeting, ...prev]);
    return newMeeting.id;
  }, []);

  const updateMeeting = useCallback((id: string, updates: Partial<Meeting>) => {
    setMeetings(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
  }, []);

  const deleteMeeting = useCallback((id: string) => {
    setMeetings(prev => prev.filter(m => m.id !== id));
  }, []);

  return {
    meetings,
    addMeeting,
    updateMeeting,
    deleteMeeting
  };
}
