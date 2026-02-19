'use client';

import { useState } from 'react';
import NoteGraph from '@/components/NoteGraph';
import { Panel, ReactFlowProvider } from 'reactflow';

export default function Home() {
  const [notes, setNotes] = useState([]); // Array of { id, content, position? }
  const [connections, setConnections] = useState([]); // Array of { sourceId, targetId, reason }
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const addNote = async () => {
    if (!input.trim()) return;
    setLoading(true);

    const newNoteId = Date.now().toString();
    const newNote = { id: newNoteId, content: input, position: null }; // Position will be handled by Graph or random

    try {
      // Optimistic update
      // setNotes(prev => [...prev, newNote]); 
      // Actually, let's wait for AI to see if we get connections, 
      // but we should show it immediately to be responsive.
      // We'll add it to state, then update connections after API call.

      const currentNotes = [...notes]; // Snapshot for API
      setNotes(prev => [...prev, newNote]);
      setInput(''); // Clear input

      const response = await fetch('/api/organize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          note: input,
          existingNotes: currentNotes
        }),
      });

      if (!response.ok) throw new Error('Failed to organize');

      const data = await response.json();

      if (data.connections && data.connections.length > 0) {
        const newConnections = data.connections.map(conn => ({
          sourceId: newNoteId,
          targetId: conn.targetId,
          reason: conn.reason
        }));
        setConnections(prev => [...prev, ...newConnections]);
      }

    } catch (error) {
      console.error("Error adding note:", error);
      alert("Failed to organize note with AI, but it was saved.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="main-container">
      <div className="sidebar">
        <div className="sidebar-header">
          Smart Study Notes
        </div>
        <div className="notes-list">
          {notes.length === 0 && <p style={{ color: 'var(--secondary)', textAlign: 'center', marginTop: '2rem' }}>No notes yet. Start typing!</p>}
          {notes.map(note => (
            <div key={note.id} className="note-item">
              {note.content}
            </div>
          ))}
        </div>
        <div className="note-input-area">
          <textarea
            placeholder="Type your study note here..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                addNote();
              }
            }}
          />
          <button onClick={addNote} disabled={loading}>
            {loading ? 'Analyzing...' : 'Add Note'}
          </button>
        </div>
      </div>

      <div className="graph-container">
        <ReactFlowProvider>
          <NoteGraph notes={notes} connections={connections} />
        </ReactFlowProvider>
        {loading && <div className="loading-overlay">Organizing...</div>}
      </div>
    </main>
  );
}
