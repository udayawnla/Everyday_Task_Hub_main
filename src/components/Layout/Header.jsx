import React, { useState, useEffect } from 'react';

const Header = ({ activeUser, micStatus, micEnabled = true }) => {
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Determine mic display status
    const getMicDisplay = () => {
        if (!micEnabled) {
            return { color: 'var(--error)', text: '🔇 Mic Disabled', glow: false };
        }
        switch (micStatus) {
            case 'listening':
                return { color: '#22c55e', text: '🎤 Listening...', glow: true };
            case 'processing':
                return { color: '#3b82f6', text: '⚡ Processing...', glow: true };
            case 'error':
                return { color: 'var(--error)', text: '❌ Error', glow: false };
            case 'muted':
                return { color: '#6b7280', text: '🔇 Muted', glow: false };
            default:
                return { color: '#22c55e', text: '🎤 Ready', glow: false };
        }
    };

    const micDisplay = getMicDisplay();

    return (
        <header className="glass-panel" style={{
            padding: '1rem 2rem',
            marginBottom: '2rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            position: 'sticky',
            top: '1rem',
            zIndex: 100
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: 'var(--accent-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.2rem'
                }}>
                    🎙️
                </div>
                <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>Everyday Tasks Hub</h1>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.2rem', fontWeight: 600 }}>
                        {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {time.toLocaleDateString()}
                    </div>
                </div>

                {/* Mic Status Indicator */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem 1rem',
                    background: 'rgba(255,255,255,0.05)',
                    borderRadius: 'var(--radius-lg)',
                    border: `1px solid ${micDisplay.color}40`,
                    transition: 'all 0.3s ease'
                }}>
                    <div style={{
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        background: micDisplay.color,
                        boxShadow: micDisplay.glow ? `0 0 10px ${micDisplay.color}` : 'none',
                        animation: micDisplay.glow ? 'pulse-glow 1.5s infinite' : 'none',
                        transition: 'all 0.3s ease'
                    }} />
                    <span style={{ fontSize: '0.85rem', color: micDisplay.color, fontWeight: 500 }}>
                        {micDisplay.text}
                    </span>
                </div>

                {/* User Avatar & Name */}
                <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.75rem',
                    padding: '0.4rem 1rem 0.4rem 0.4rem',
                    background: 'rgba(255,255,255,0.05)',
                    borderRadius: '24px',
                    transition: 'all 0.3s ease'
                }}>
                    <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        background: activeUser?.avatar ? 'transparent' : 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 'bold',
                        fontSize: activeUser?.avatar ? '1.4rem' : '1rem',
                        color: 'white',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                    }}>
                        {activeUser?.avatar || (activeUser?.name ? activeUser.name[0].toUpperCase() : '👤')}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                            {activeUser?.name || 'Guest'}
                        </span>
                        {activeUser?.name && (
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                                Active
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
