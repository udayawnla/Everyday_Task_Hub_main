import React from 'react';

const PhrasingAssistant = ({ routine }) => {
    if (!routine) return null;

    const suggestions = [
        `"Alexa, start ${routine.title}"`,
        `"Alexa, it's time for ${routine.title}"`,
        `"Alexa, turn on ${routine.title} mode"`
    ];

    return (
        <div className="glass-panel animate-slide-up" style={{
            padding: '1.5rem',
            marginTop: '2rem',
            borderLeft: '4px solid var(--accent-secondary)',
            background: 'linear-gradient(90deg, rgba(245, 158, 11, 0.1), transparent)'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                <span style={{ fontSize: '1.5rem' }}>💡</span>
                <h3 style={{ margin: 0 }}>Phrasing Assistant</h3>
            </div>

            <p style={{ margin: '0 0 1rem 0', color: 'var(--text-secondary)' }}>
                Try saying one of these to activate <strong>{routine.title}</strong>:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {suggestions.map((text, index) => (
                    <div
                        key={index}
                        style={{
                            padding: '0.75rem',
                            background: 'rgba(255,255,255,0.05)',
                            borderRadius: 'var(--radius-sm)',
                            fontFamily: 'monospace',
                            fontSize: '1rem',
                            cursor: 'pointer',
                            transition: 'background 0.2s'
                        }}
                        onClick={() => {
                            // Copy to clipboard simulation or just visual feedback
                            alert(`Copied: ${text}`);
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                    >
                        {text}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PhrasingAssistant;
