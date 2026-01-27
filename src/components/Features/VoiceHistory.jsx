import React, { useState } from 'react';

const VoiceHistory = ({ 
    voiceHistory = [], 
    historyEnabled = true,
    onDeleteEntry,
    onDeleteAll,
    onToggleHistory,
    onRefresh
}) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [deleteConfirmId, setDeleteConfirmId] = useState(null);
    const [showDeleteAllConfirm, setShowDeleteAllConfirm] = useState(false);

    // Format timestamp
    const formatTime = (isoString) => {
        if (!isoString) return '';
        const date = new Date(isoString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        
        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    // Get icon for category
    const getCategoryIcon = (category) => {
        const icons = {
            routine: '☀️',
            grocery: '🛒',
            privacy: '🛡️',
            home: '🏠',
            profile: '👤',
            general: '🎤'
        };
        return icons[category] || '🎤';
    };

    // Get color for category
    const getCategoryColor = (category) => {
        const colors = {
            routine: '#f59e0b',
            grocery: '#10b981',
            privacy: '#3b82f6',
            home: '#8b5cf6',
            profile: '#ec4899',
            general: '#6b7280'
        };
        return colors[category] || '#6b7280';
    };

    const handleDeleteEntry = (entryId, visitorId) => {
        if (deleteConfirmId === entryId) {
            onDeleteEntry?.(entryId, visitorId);
            setDeleteConfirmId(null);
        } else {
            setDeleteConfirmId(entryId);
            setTimeout(() => setDeleteConfirmId(null), 3000);
        }
    };

    const handleDeleteAll = () => {
        if (showDeleteAllConfirm) {
            onDeleteAll?.();
            setShowDeleteAllConfirm(false);
        } else {
            setShowDeleteAllConfirm(true);
            setTimeout(() => setShowDeleteAllConfirm(false), 5000);
        }
    };

    return (
        <div className="glass-panel" style={{
            marginTop: '1.5rem',
            padding: '1rem 1.5rem',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            background: 'rgba(139, 92, 246, 0.05)'
        }}>
            {/* Header */}
            <div
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontSize: '1.3rem' }}>📜</span>
                    <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#a78bfa' }}>Voice History</h3>
                    {voiceHistory.length > 0 && (
                        <span style={{
                            background: 'rgba(139, 92, 246, 0.2)',
                            color: '#a78bfa',
                            padding: '0.2rem 0.6rem',
                            borderRadius: '12px',
                            fontSize: '0.75rem',
                            fontWeight: 600
                        }}>
                            {voiceHistory.length} {voiceHistory.length === 1 ? 'entry' : 'entries'}
                        </span>
                    )}
                    {!historyEnabled && (
                        <span style={{
                            background: 'var(--error)',
                            color: 'white',
                            padding: '0.2rem 0.5rem',
                            borderRadius: '4px',
                            fontSize: '0.7rem',
                            fontWeight: 600
                        }}>
                            DISABLED
                        </span>
                    )}
                </div>
                <span style={{ fontSize: '1.2rem' }}>{isExpanded ? '▲' : '▼'}</span>
            </div>

            {/* Expanded Content */}
            {isExpanded && (
                <div className="animate-slide-up" style={{ 
                    marginTop: '1.5rem', 
                    borderTop: '1px solid rgba(255,255,255,0.1)', 
                    paddingTop: '1.5rem' 
                }}>
                    {/* Controls */}
                    <div style={{ 
                        display: 'flex', 
                        gap: '0.75rem', 
                        marginBottom: '1rem',
                        flexWrap: 'wrap'
                    }}>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onRefresh?.();
                            }}
                            style={{
                                padding: '0.5rem 1rem',
                                background: 'rgba(59, 130, 246, 0.1)',
                                border: '1px solid rgba(59, 130, 246, 0.3)',
                                borderRadius: '6px',
                                color: '#60a5fa',
                                cursor: 'pointer',
                                fontWeight: 600,
                                fontSize: '0.85rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem'
                            }}
                        >
                            🔄 Refresh
                        </button>

                        {voiceHistory.length > 0 && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteAll();
                                }}
                                style={{
                                    padding: '0.5rem 1rem',
                                    background: showDeleteAllConfirm ? 'rgba(239, 68, 68, 0.3)' : 'rgba(239, 68, 68, 0.1)',
                                    border: '1px solid var(--error)',
                                    borderRadius: '6px',
                                    color: 'var(--error)',
                                    cursor: 'pointer',
                                    fontWeight: 600,
                                    fontSize: '0.85rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem'
                                }}
                            >
                                🗑️ {showDeleteAllConfirm ? 'Click to Confirm' : 'Delete All'}
                            </button>
                        )}
                    </div>

                    {/* History List */}
                    {!historyEnabled ? (
                        <div style={{
                            padding: '2rem',
                            textAlign: 'center',
                            color: 'var(--text-secondary)'
                        }}>
                            <span style={{ fontSize: '2rem', display: 'block', marginBottom: '1rem' }}>🔇</span>
                            <p style={{ margin: 0 }}>Voice history recording is disabled.</p>
                            <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.85rem' }}>
                                Enable it to see what Alexa is recording.
                            </p>
                        </div>
                    ) : voiceHistory.length === 0 ? (
                        <div style={{
                            padding: '2rem',
                            textAlign: 'center',
                            color: 'var(--text-secondary)'
                        }}>
                            <span style={{ fontSize: '2rem', display: 'block', marginBottom: '1rem' }}>📭</span>
                            <p style={{ margin: 0 }}>No voice history yet.</p>
                            <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.85rem' }}>
                                Voice commands from Alexa will appear here.
                            </p>
                        </div>
                    ) : (
                        <div style={{ 
                            maxHeight: '400px', 
                            overflowY: 'auto',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.75rem'
                        }}>
                            {voiceHistory.map((entry) => (
                                <div 
                                    key={entry.id}
                                    style={{
                                        padding: '1rem',
                                        background: 'rgba(255,255,255,0.03)',
                                        borderRadius: '8px',
                                        borderLeft: `3px solid ${getCategoryColor(entry.category)}`,
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'flex-start',
                                        gap: '1rem'
                                    }}
                                >
                                    <div style={{ flex: 1 }}>
                                        <div style={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            gap: '0.5rem',
                                            marginBottom: '0.5rem'
                                        }}>
                                            <span style={{ fontSize: '1.2rem' }}>{getCategoryIcon(entry.category)}</span>
                                            <span style={{ fontWeight: 600 }}>{entry.utterance}</span>
                                            {entry.userName && (
                                                <span style={{
                                                    padding: '0.15rem 0.5rem',
                                                    background: 'rgba(236, 72, 153, 0.2)',
                                                    color: '#ec4899',
                                                    borderRadius: '4px',
                                                    fontSize: '0.7rem'
                                                }}>
                                                    {entry.userName}
                                                </span>
                                            )}
                                        </div>
                                        <div style={{ 
                                            display: 'flex', 
                                            alignItems: 'center', 
                                            gap: '1rem',
                                            fontSize: '0.8rem',
                                            color: 'var(--text-secondary)',
                                            flexWrap: 'wrap'
                                        }}>
                                            <span>🕐 {formatTime(entry.timestamp)}</span>
                                            {entry.visitorId && (
                                                <span style={{ opacity: 0.7 }}>👤 {entry.visitorId}</span>
                                            )}
                                            <span style={{
                                                padding: '0.15rem 0.5rem',
                                                background: `${getCategoryColor(entry.category)}20`,
                                                color: getCategoryColor(entry.category),
                                                borderRadius: '4px',
                                                fontSize: '0.7rem',
                                                textTransform: 'uppercase'
                                            }}>
                                                {entry.category}
                                            </span>
                                            {entry.activeTile && entry.activeTile !== 'home' && (
                                                <span>📍 {entry.activeTile}</span>
                                            )}
                                        </div>
                                        {entry.response && (
                                            <div style={{
                                                marginTop: '0.5rem',
                                                padding: '0.5rem',
                                                background: 'rgba(0,0,0,0.2)',
                                                borderRadius: '4px',
                                                fontSize: '0.85rem',
                                                color: 'var(--text-secondary)',
                                                fontStyle: 'italic'
                                            }}>
                                                💬 {entry.response}
                                            </div>
                                        )}
                                    </div>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteEntry(entry.id, entry.visitorId);
                                        }}
                                        style={{
                                            padding: '0.4rem',
                                            background: deleteConfirmId === entry.id ? 'var(--error)' : 'transparent',
                                            border: 'none',
                                            borderRadius: '4px',
                                            cursor: 'pointer',
                                            opacity: 0.6,
                                            transition: 'all 0.2s',
                                            fontSize: '1rem'
                                        }}
                                        title={deleteConfirmId === entry.id ? 'Click again to confirm' : 'Delete entry'}
                                    >
                                        {deleteConfirmId === entry.id ? '✓' : '✕'}
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Info */}
                    <div style={{ 
                        marginTop: '1rem',
                        padding: '0.75rem', 
                        background: 'rgba(139, 92, 246, 0.1)',
                        borderRadius: '8px',
                        fontSize: '0.85rem',
                        color: '#a78bfa'
                    }}>
                        <span style={{ marginRight: '0.5rem' }}>💡</span>
                        This shows what Alexa commands are being recorded. Say "Alexa, delete my history" to clear all data.
                    </div>
                </div>
            )}
        </div>
    );
};

export default VoiceHistory;
