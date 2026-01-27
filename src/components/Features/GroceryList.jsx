import React, { useState } from 'react';

const GroceryList = ({ items = [], pendingItem, onRemoveItem, onClearAll, lastAction }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Filter out pending items for the count
  const confirmedItems = items.filter(item => !item.isPending);
  const pendingItems = items.filter(item => item.isPending);

  const handleClearAll = () => {
    if (showClearConfirm) {
      onClearAll?.();
      setShowClearConfirm(false);
    } else {
      setShowClearConfirm(true);
      setTimeout(() => setShowClearConfirm(false), 5000);
    }
  };

  return (
    <div className="glass-panel" style={{
      marginTop: '2rem',
      padding: '1.5rem',
      border: pendingItems.length > 0 ? '2px solid var(--accent-secondary)' : '1px solid rgba(255,255,255,0.1)',
      background: pendingItems.length > 0 ? 'rgba(245, 158, 11, 0.05)' : 'rgba(255,255,255,0.02)'
    }}>
      {/* Header */}
      <div
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontSize: '1.5rem' }}>🛒</span>
          <h3 style={{ margin: 0 }}>Grocery List</h3>
          <span style={{ 
            background: 'var(--accent-primary)', 
            color: 'white', 
            padding: '0.2rem 0.6rem', 
            borderRadius: '20px',
            fontSize: '0.8rem',
            fontWeight: 600
          }}>
            {confirmedItems.length}
          </span>
          {pendingItems.length > 0 && (
            <span style={{ 
              background: 'var(--accent-secondary)', 
              color: 'white', 
              padding: '0.2rem 0.6rem', 
              borderRadius: '20px',
              fontSize: '0.8rem',
              fontWeight: 600
            }}>
              {pendingItems.length} pending
            </span>
          )}
        </div>
        <span style={{ fontSize: '1.2rem' }}>{isExpanded ? '▲' : '▼'}</span>
      </div>

      {/* Pending Item Alert (from Alexa) */}
      {pendingItems.map((item) => (
        <div key={item.id} className="animate-slide-up" style={{
          marginTop: '1rem',
          padding: '1rem',
          background: 'rgba(245, 158, 11, 0.15)',
          borderRadius: '8px',
          border: '1px solid var(--accent-secondary)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem'
        }}>
          <span style={{ fontSize: '1.5rem' }}>🎤</span>
          <div style={{ flex: 1 }}>
            <p style={{ margin: 0, fontWeight: 600 }}>Alexa wants to add:</p>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '1.1rem', color: 'var(--accent-secondary)' }}>
              "{item.item}"
            </p>
            {item.userName && (
              <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                from {item.userName}
              </p>
            )}
          </div>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Say "Yes" to confirm
          </span>
        </div>
      ))}

      {/* Recently Added Notification */}
      {lastAction === 'CONFIRM_ITEM' && confirmedItems.length > 0 && (
        <div className="animate-slide-up" style={{
          marginTop: '1rem',
          padding: '0.75rem',
          background: 'rgba(16, 185, 129, 0.15)',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          color: 'var(--success)'
        }}>
          <span>✅</span>
          <span>Item added to your list!</span>
        </div>
      )}

      {isExpanded && (
        <div className="animate-slide-up" style={{ marginTop: '1.5rem' }}>
          {/* Clear All Button */}
          {confirmedItems.length > 0 && (
            <div style={{ marginBottom: '1rem' }}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleClearAll();
                }}
                style={{
                  padding: '0.5rem 1rem',
                  background: showClearConfirm ? 'rgba(239, 68, 68, 0.3)' : 'rgba(239, 68, 68, 0.1)',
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
                🗑️ {showClearConfirm ? 'Click to Confirm Clear All' : 'Clear All Items'}
              </button>
            </div>
          )}

          {/* Items List */}
          {confirmedItems.length === 0 ? (
            <div style={{ 
              textAlign: 'center', 
              padding: '2rem', 
              color: 'var(--text-secondary)',
              background: 'rgba(255,255,255,0.02)',
              borderRadius: '8px'
            }}>
              <span style={{ fontSize: '2rem', display: 'block', marginBottom: '0.5rem' }}>📝</span>
              <p style={{ margin: 0 }}>No items yet</p>
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem' }}>
                Say "Alexa, add milk to my grocery list"
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {confirmedItems.map((item, index) => (
                <div
                  key={item.id}
                  className="animate-slide-up"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem 1rem',
                    background: 'rgba(255,255,255,0.03)',
                    borderRadius: '8px',
                    transition: 'all 0.2s',
                    animationDelay: `${index * 0.05}s`
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ 
                      width: '24px', 
                      height: '24px', 
                      borderRadius: '50%', 
                      border: '2px solid var(--accent-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.7rem',
                      cursor: 'pointer'
                    }}>
                      {index + 1}
                    </span>
                    <span>{item.item}</span>
                    {item.userName && (
                      <span style={{
                        padding: '0.15rem 0.5rem',
                        background: 'rgba(236, 72, 153, 0.2)',
                        color: '#ec4899',
                        borderRadius: '4px',
                        fontSize: '0.7rem'
                      }}>
                        {item.userName}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => onRemoveItem?.(item.id, item.visitorId)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--error)',
                      cursor: 'pointer',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '4px',
                      transition: 'all 0.2s'
                    }}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Voice Command Hint */}
          <div style={{ 
            marginTop: '1.5rem', 
            padding: '0.75rem', 
            background: 'rgba(59, 130, 246, 0.1)',
            borderRadius: '8px',
            fontSize: '0.85rem',
            color: 'var(--text-secondary)'
          }}>
            <span style={{ marginRight: '0.5rem' }}>💡</span>
            Say: "Alexa, add tomatoes to my grocery list"
          </div>
        </div>
      )}
    </div>
  );
};

export default GroceryList;
