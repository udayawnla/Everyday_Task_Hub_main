import React from 'react';

const UserSwitcher = ({ profiles = [], activeProfile, onSwitchProfile, hubState }) => {
    const hasProfiles = profiles.length > 0;

    // Format last seen time
    const formatLastSeen = (isoString) => {
        if (!isoString) return '';
        const date = new Date(isoString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        
        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
        return date.toLocaleDateString();
    };

    return (
        <div className="glass-panel" style={{
            padding: '1.5rem',
            marginBottom: '2rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-secondary)' }}>
                    👥 Alexa Profiles
                </h3>
                {hasProfiles && (
                    <span style={{ 
                        fontSize: '0.8rem', 
                        color: 'var(--success)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}>
                        <span>🎤</span>
                        {profiles.length} registered via Alexa
                    </span>
                )}
            </div>

            {!hasProfiles ? (
                // No profiles yet - show instruction
                <div style={{
                    padding: '2rem',
                    background: 'rgba(59, 130, 246, 0.1)',
                    borderRadius: '12px',
                    textAlign: 'center',
                    border: '2px dashed rgba(59, 130, 246, 0.3)'
                }}>
                    <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>🎤</span>
                    <h4 style={{ margin: '0 0 0.5rem 0' }}>No profiles yet</h4>
                    <p style={{ margin: '0 0 1rem 0', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                        Profiles are created when you use Alexa!
                    </p>
                    <div style={{
                        background: 'rgba(0,0,0,0.2)',
                        padding: '1rem',
                        borderRadius: '8px',
                        fontFamily: 'monospace',
                        fontSize: '0.9rem'
                    }}>
                        <p style={{ margin: '0 0 0.5rem 0', color: 'var(--accent-secondary)' }}>Try saying:</p>
                        <p style={{ margin: 0 }}>"Alexa, open everyday tasks hub"</p>
                        <p style={{ margin: '0.25rem 0 0 0' }}>"Call me Mom"</p>
                    </div>
                </div>
            ) : (
                // Show registered profiles
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    {profiles.map((profile) => {
                        const isActive = activeProfile === profile.visitorId || 
                                        hubState?.displayName === profile.name;
                        
                        return (
                            <button
                                key={profile.visitorId}
                                onClick={() => onSwitchProfile?.(profile)}
                                style={{
                                    flex: 1,
                                    minWidth: '120px',
                                    padding: '1.25rem 1rem',
                                    border: 'none',
                                    borderRadius: 'var(--radius-md)',
                                    background: isActive
                                        ? 'linear-gradient(135deg, var(--accent-primary), #2563eb)'
                                        : 'rgba(255,255,255,0.05)',
                                    color: 'white',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    boxShadow: isActive ? '0 0 20px var(--accent-glow)' : 'none',
                                    position: 'relative'
                                }}
                            >
                                {/* Alexa badge */}
                                <span style={{
                                    position: 'absolute',
                                    top: '0.5rem',
                                    right: '0.5rem',
                                    fontSize: '0.7rem',
                                    background: 'rgba(0,0,0,0.3)',
                                    padding: '0.2rem 0.4rem',
                                    borderRadius: '4px'
                                }}>
                                    🎤
                                </span>
                                
                                <span style={{ fontSize: '2.5rem' }}>{profile.avatar || '👤'}</span>
                                <span style={{ fontWeight: 600, fontSize: '1.1rem' }}>{profile.name}</span>
                                <span style={{ 
                                    fontSize: '0.75rem', 
                                    color: isActive ? 'rgba(255,255,255,0.8)' : 'var(--text-secondary)'
                                }}>
                                    {formatLastSeen(profile.lastSeen)}
                                </span>
                                
                                {isActive && (
                                    <span style={{
                                        position: 'absolute',
                                        bottom: '0.5rem',
                                        background: 'var(--success)',
                                        color: 'white',
                                        padding: '0.15rem 0.5rem',
                                        borderRadius: '10px',
                                        fontSize: '0.7rem',
                                        fontWeight: 600
                                    }}>
                                        ACTIVE
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Voice command hint */}
            <div style={{ 
                marginTop: '0.5rem',
                padding: '0.75rem', 
                background: 'rgba(245, 158, 11, 0.1)',
                borderRadius: '8px',
                fontSize: '0.85rem',
                color: 'var(--accent-secondary)',
                textAlign: 'center'
            }}>
                <span style={{ marginRight: '0.5rem' }}>💡</span>
                Say "Alexa, call me [your name]" to create or switch profiles
            </div>
        </div>
    );
};

export default UserSwitcher;
