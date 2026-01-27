import React, { useState } from 'react';

const PrivacyWidget = ({ privacy, onToggleMicrophone, onDeleteHistory }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const micEnabled = privacy?.microphoneEnabled ?? true;
    const lastHistoryDelete = privacy?.lastHistoryDelete;

    const handleDeleteHistory = () => {
        onDeleteHistory?.();
        setShowDeleteConfirm(true);
        setTimeout(() => setShowDeleteConfirm(false), 3000);
    };

    const formatDeleteTime = (isoString) => {
        if (!isoString) return null;
        const date = new Date(isoString);
        return date.toLocaleString();
    };

    return (
        <div className="glass-panel" style={{
            marginTop: '2rem',
            padding: '1rem 1.5rem',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            background: 'rgba(16, 185, 129, 0.05)'
        }}>
            <div
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontSize: '1.3rem' }}>🛡️</span>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--success)' }}>Privacy & Data Control</h3>
                    {!micEnabled && (
                        <span style={{
                            background: 'var(--error)',
                            color: 'white',
                            padding: '0.2rem 0.5rem',
                            borderRadius: '4px',
                            fontSize: '0.7rem',
                            fontWeight: 600
                        }}>
                            MIC OFF
                        </span>
                    )}
                </div>
                <span style={{ fontSize: '1.2rem' }}>{isExpanded ? '▲' : '▼'}</span>
            </div>

            {isExpanded && (
                <div className="animate-slide-up" style={{ marginTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1.5rem' }}>
                    <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', marginTop: 0 }}>
                        You are in control of your data. Manage your privacy settings below.
                    </p>

                    {/* Microphone Toggle */}
                    <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        padding: '1rem',
                        background: 'rgba(255,255,255,0.03)',
                        borderRadius: '8px',
                        marginBottom: '1rem'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <span style={{ fontSize: '1.5rem' }}>{micEnabled ? '🎤' : '🔇'}</span>
                            <div>
                                <p style={{ margin: 0, fontWeight: 600 }}>Microphone</p>
                                <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                    {micEnabled ? 'Voice detection is active' : 'Voice detection is disabled'}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onToggleMicrophone?.();
                            }}
                            style={{
                                padding: '0.5rem 1rem',
                                background: micEnabled ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                                border: `1px solid ${micEnabled ? 'var(--error)' : 'var(--success)'}`,
                                borderRadius: '6px',
                                color: micEnabled ? 'var(--error)' : 'var(--success)',
                                cursor: 'pointer',
                                fontWeight: 600,
                                transition: 'all 0.2s'
                            }}
                        >
                            {micEnabled ? 'Turn Off' : 'Turn On'}
                        </button>
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteHistory();
                            }}
                            style={{
                                flex: 1,
                                minWidth: '200px',
                                background: showDeleteConfirm ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.1)',
                                border: `1px solid ${showDeleteConfirm ? 'var(--success)' : 'var(--error)'}`,
                                color: showDeleteConfirm ? 'var(--success)' : 'var(--error)',
                                padding: '0.75rem 1rem',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontWeight: 600,
                                transition: 'all 0.2s',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.5rem'
                            }}
                        >
                            <span>{showDeleteConfirm ? '✅' : '🗑️'}</span>
                            {showDeleteConfirm ? 'History Deleted!' : "Delete Today's History"}
                        </button>
                    </div>

                    {/* Last Delete Time */}
                    {lastHistoryDelete && (
                        <div style={{
                            padding: '0.75rem',
                            background: 'rgba(59, 130, 246, 0.1)',
                            borderRadius: '8px',
                            marginBottom: '1rem',
                            fontSize: '0.85rem'
                        }}>
                            <span style={{ marginRight: '0.5rem' }}>📅</span>
                            Last history deletion: {formatDeleteTime(lastHistoryDelete)}
                        </div>
                    )}

                    {/* Privacy Info */}
                    <div style={{ 
                        fontSize: '0.85rem', 
                        color: 'var(--text-secondary)',
                        background: 'rgba(255,255,255,0.02)',
                        padding: '1rem',
                        borderRadius: '8px'
                    }}>
                        <p style={{ margin: '0 0 0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span>•</span> Voice recordings are auto-deleted after 24h.
                        </p>
                        <p style={{ margin: '0 0 0.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span>•</span> No data is shared with third parties without consent.
                        </p>
                        <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span>•</span> Say "Alexa, delete my history" to clear voice data.
                        </p>
                    </div>

                    {/* Voice Command Hint */}
                    <div style={{ 
                        marginTop: '1rem', 
                        padding: '0.75rem', 
                        background: 'rgba(245, 158, 11, 0.1)',
                        borderRadius: '8px',
                        fontSize: '0.85rem',
                        color: 'var(--accent-secondary)'
                    }}>
                        <span style={{ marginRight: '0.5rem' }}>💡</span>
                        Try saying: "Alexa, turn microphone off" or "Alexa, show privacy settings"
                    </div>
                </div>
            )}
        </div>
    );
};

export default PrivacyWidget;
