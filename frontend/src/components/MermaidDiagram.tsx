'use client';

import { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';

// Initialize mermaid with dark theme
mermaid.initialize({
    startOnLoad: false,
    theme: 'dark',
    securityLevel: 'loose',
    themeVariables: {
        primaryColor: '#22c55e',
        primaryTextColor: '#ffffff',
        primaryBorderColor: '#22c55e',
        lineColor: '#a1a1aa',
        secondaryColor: '#18181b',
        tertiaryColor: '#0a0a0a',
        background: '#0a0a0a',
        mainBkg: '#18181b',
        nodeBorder: '#22c55e',
        clusterBkg: '#18181b',
        clusterBorder: '#27272a',
        titleColor: '#ffffff',
        edgeLabelBackground: '#0a0a0a',
    },
    flowchart: {
        htmlLabels: true,
        curve: 'basis',
        padding: 15,
    },
});

interface MermaidDiagramProps {
    code: string;
}

export default function MermaidDiagram({ code }: MermaidDiagramProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [error, setError] = useState<string | null>(null);
    const [isRendered, setIsRendered] = useState(false);

    useEffect(() => {
        if (!containerRef.current || !code) return;

        const renderDiagram = async () => {
            try {
                setError(null);
                setIsRendered(false);

                // Generate a unique ID for the diagram
                const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;

                // Clean up the code
                let cleanCode = code.trim();

                // Remove markdown code fences if present
                if (cleanCode.startsWith('```')) {
                    const lines = cleanCode.split('\n');
                    cleanCode = lines.slice(1, lines[lines.length - 1].trim() === '```' ? -1 : undefined).join('\n');
                }

                // Ensure it starts with a valid diagram type
                if (!cleanCode.startsWith('graph') && !cleanCode.startsWith('flowchart')) {
                    cleanCode = 'graph TD\n' + cleanCode;
                }

                // Render the diagram
                const { svg } = await mermaid.render(id, cleanCode);

                if (containerRef.current) {
                    containerRef.current.innerHTML = svg;
                    setIsRendered(true);
                }
            } catch (err) {
                console.error('Mermaid rendering failed:', err);
                setError('Failed to render diagram');
                if (containerRef.current) {
                    containerRef.current.innerHTML = '';
                }
            }
        };

        renderDiagram();
    }, [code]);

    if (!code) {
        return null;
    }

    return (
        <div
            className="w-full overflow-x-auto rounded-lg border animate-fade-in"
            style={{
                background: 'var(--lucid-bg)',
                borderColor: 'var(--lucid-border)',
                padding: '1rem',
            }}
        >
            {/* Header */}
            <div className="flex items-center gap-2 mb-3 pb-2" style={{ borderBottom: '1px solid var(--lucid-border)' }}>
                <span
                    className="w-2 h-2 rounded-full animate-pulse"
                    style={{ background: 'var(--lucid-green)' }}
                />
                <span
                    className="text-xs font-mono font-semibold"
                    style={{ color: 'var(--lucid-green)' }}
                >
                    SYSTEM ARCHITECTURE
                </span>
            </div>

            {/* Diagram Container */}
            {error ? (
                <div className="text-center py-4">
                    <p className="text-red-400 text-sm">{error}</p>
                    <pre className="mt-2 text-xs text-gray-500 overflow-auto max-h-32 p-2 rounded bg-zinc-900">
                        {code}
                    </pre>
                </div>
            ) : (
                <div
                    ref={containerRef}
                    className="flex justify-center items-center min-h-[100px]"
                    style={{
                        opacity: isRendered ? 1 : 0.5,
                        transition: 'opacity 0.3s ease',
                    }}
                />
            )}
        </div>
    );
}
