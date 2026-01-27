import React from 'react';

const AlexaStatus = ({ isConnected, isLoading, error, lastSync, hubState, onReset }) => {
  // Format last sync time
  const formatTime = (date) => {
    if (!date) return 'Never';
    return new Date(date).toLocaleTimeString();
  };

  // Get status color and icon
  const getStatusInfo = () => {
    if (isLoading) return { color: '#f59e0b', icon: '⏳', text: 'Connecting...' };
    if (error) return { color: '#ef4444', icon: '❌', text: 'Disconnected' };
    if (isConnected) return { color: '#10b981', icon: '✅', text: 'Connected' };
    return { color: '#6b7280', icon: '⚪', text: 'Unknown' };
  };

  const status = getStatusInfo();

  // Get last action display text
  const getActionDisplay = (action) => {
    const actions = {
      'OPEN_HUB': '🏠 Hub Opened',
      'MORNING_ROUTINE_STARTED': '☀️ Morning Routine',
      'ADD_ITEM': '➕ Adding Item...',
      'CONFIRM_ITEM': '✅ Item Added',
      'REMOVE_ITEM': '🗑️ Item Removed',
      'SWITCH_PROFILE': '👤 Profile Switched',
      'OPEN_PRIVACY_DASHBOARD': '🔒 Privacy Dashboard',
      'TOGGLE_MICROPHONE': '🎤 Mic Toggled',
      'DELETE_HISTORY': '🗑️ History Deleted',
      'OPEN_GROCERY_LIST': '🛒 Grocery List',
      'NONE': '—'
    };
    return actions[action] || action || '—';
  };

  return (
    <div className="glass-panel" style={{
      padding: '1rem 1.5rem',
      marginBottom: '2rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '1rem',
      background: isConnected 
        ? 'linear-gradient(90deg, rgba(16, 185, 129, 0.1), transparent)'
        : error 
          ? 'linear-gradient(90deg, rgba(239, 68, 68, 0.1), transparent)'
          : 'rgba(255,255,255,0.02)',
      borderLeft: `4px solid ${status.color}`
    }}>
      {/* Left: Connection Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ 
          width: '40px', 
          height: '40px', 
          borderRadius: '50%', 
          background: `${status.color}20`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.2rem'
        }}>
          {status.icon}
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontWeight: 600 }}>Backend Status:</span>
            <span style={{ color: status.color, fontWeight: 600 }}>{status.text}</span>
          </div>
          {error && (
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: 'var(--error)' }}>
              {error}
            </p>
          )}
          {!error && (
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Last sync: {formatTime(lastSync)}
            </p>
          )}
        </div>
      </div>

      {/* Center: Current Hub State */}
      {isConnected && hubState && (
        <div style={{ 
          display: 'flex', 
          gap: '1.5rem',
          padding: '0.5rem 1rem',
          background: 'rgba(255,255,255,0.03)',
          borderRadius: '8px'
        }}>
          <div style={{ textAlign: 'center' }}>
            <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Active Tile</p>
            <p style={{ margin: '0.25rem 0 0 0', fontWeight: 600, textTransform: 'capitalize' }}>
              {hubState.activeTile?.replace('_', ' ') || 'Home'}
            </p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Last Action</p>
            <p style={{ margin: '0.25rem 0 0 0', fontWeight: 600 }}>
              {getActionDisplay(hubState.lastAction)}
            </p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Profile</p>
            <p style={{ margin: '0.25rem 0 0 0', fontWeight: 600, textTransform: 'capitalize' }}>
              {hubState.profile || 'Student'}
            </p>
          </div>
        </div>
      )}

      {/* Right: Actions */}
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        {isConnected && (
          <button
            onClick={onReset}
            style={{
              padding: '0.5rem 1rem',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid var(--error)',
              borderRadius: '6px',
              color: 'var(--error)',
              cursor: 'pointer',
              fontSize: '0.85rem',
              transition: 'all 0.2s'
            }}
          >
            Reset State
          </button>
        )}
        {!isConnected && !isLoading && (
          <div style={{ 
            padding: '0.5rem 1rem',
            background: 'rgba(245, 158, 11, 0.1)',
            borderRadius: '6px',
            fontSize: '0.85rem',
            color: 'var(--accent-secondary)'
          }}>
            Run: <code>npm start</code> in backend folder
          </div>
        )}
      </div>
    </div>
  );
};

export default AlexaStatus;
