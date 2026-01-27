import React from 'react';

const Footer = ({ onSimulateNoise, onTriggerError }) => {
    return (
        <footer style={{
            marginTop: 'auto',
            padding: '2rem 0',
            borderTop: '1px solid rgba(255,255,255,0.1)',
            textAlign: 'center',
            color: 'var(--text-secondary)'
        }}>
            <div style={{ marginBottom: '1rem' }}>
                <p style={{ fontSize: '0.9rem' }}>Demo Controls (Simulation)</p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <button
                        onClick={onSimulateNoise}
                        style={{
                            background: 'transparent',
                            border: '1px solid var(--text-secondary)',
                            color: 'var(--text-secondary)',
                            padding: '0.25rem 0.75rem',
                            borderRadius: 'var(--radius-sm)',
                            cursor: 'pointer',
                            fontSize: '0.8rem'
                        }}
                    >
                        🔊 Simulate Noise
                    </button>
                    <button
                        onClick={onTriggerError}
                        style={{
                            background: 'transparent',
                            border: '1px solid var(--text-secondary)',
                            color: 'var(--text-secondary)',
                            padding: '0.25rem 0.75rem',
                            borderRadius: 'var(--radius-sm)',
                            cursor: 'pointer',
                            fontSize: '0.8rem'
                        }}
                    >
                        ⚠️ Trigger Error
                    </button>
                </div>
            </div>
            <p style={{ fontSize: '0.8rem' }}>
                Amazon Alexa - Voice AI in Everyday Life | Group 7: Quad Core
            </p>
        </footer>
    );
};

export default Footer;
