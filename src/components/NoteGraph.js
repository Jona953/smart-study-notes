'use client';

import { useState, useCallback, useEffect } from 'react';
import ReactFlow, {
    Controls,
    Background,
    useNodesState,
    useEdgesState,
    addEdge,
} from 'reactflow';
import 'reactflow/dist/style.css';

// Initial nodes/edges (can be empty)
const initialNodes = [];
const initialEdges = [];

export default function NoteGraph({ notes, connections }) {
    // We need to convert our data model (notes + connections) into React Flow nodes + edges
    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

    // Update effect: Sync props to React Flow state
    useEffect(() => {
        if (!notes || !connections) return;

        // Convert notes to nodes
        // Simple layout strategy: Random position for now, or use a layout engine (dagre) if needed later.
        // Ideally the AI provides positions or we use a force-directed layout.
        // For this MVP, let's just place them in a grid or random if no position is present.
        // In a real app, we'd use 'dagre' or 'elkjs' for auto-layout.

        const newNodes = notes.map((note, index) => ({
            id: note.id,
            data: { label: note.content },
            position: note.position || { x: (index % 5) * 200 + 50, y: Math.floor(index / 5) * 100 + 50 },
            type: 'default', // or custom
        }));

        const newEdges = connections.map((conn, i) => ({
            id: `e${i}`,
            source: conn.sourceId,
            target: conn.targetId,
            label: conn.reason, // logic for connection
            type: 'smoothstep',
            animated: true,
        }));

        setNodes(newNodes);
        setEdges(newEdges);
    }, [notes, connections, setNodes, setEdges]);

    const onConnect = useCallback((params) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

    return (
        <div style={{ width: '100%', height: '100%' }}>
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                fitView
                attributionPosition="bottom-right"
            >
                <Controls />
                <Background gap={12} size={1} />
            </ReactFlow>
        </div>
    );
}
