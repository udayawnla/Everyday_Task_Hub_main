import React, { useState, useEffect } from 'react';
import Layout from './components/Layout/Layout';
import UserSwitcher from './components/Features/UserSwitcher';
import RoutineGrid from './components/Dashboard/RoutineGrid';
import PhrasingAssistant from './components/Features/PhrasingAssistant';
import PrivacyWidget from './components/Features/PrivacyWidget';
import GroceryList from './components/Features/GroceryList';
import AlexaStatus from './components/Features/AlexaStatus';
import VoiceHistory from './components/Features/VoiceHistory';
import { useHubState } from './hooks/useHubState';

function App() {
  // Use a consistent userId for backend sync
  const [userId] = useState('demo-user');
  
  // Connect to backend - now includes profiles, tasks, and voice history
  const { 
    hubState, 
    profiles,
    tasks,
    voiceHistory,
    groceryItems,
    isConnected, 
    isLoading, 
    error, 
    lastSync,
    updateHubState, 
    resetHubState,
    simulateTask,
    fetchVoiceHistory,
    deleteVoiceHistory,
    deleteHistoryEntry,
    toggleVoiceHistory,
    clearAllGroceryLists
  } = useHubState(userId);

  // Local UI state - now based on Alexa-registered profiles
  const [activeProfile, setActiveProfile] = useState(null);
  const [micStatus, setMicStatus] = useState('idle');
  const [selectedRoutine, setSelectedRoutine] = useState(null);
  const [alexaSimulation, setAlexaSimulation] = useState(null); // For showing Alexa response

  // Get active user info from profiles
  const activeUser = activeProfile 
    ? profiles.find(p => p.visitorId === activeProfile) 
    : (profiles.length > 0 ? profiles[0] : null);

  // Sync profile from Alexa/backend when hubState changes
  useEffect(() => {
    if (hubState?.displayName) {
      // Find profile that matches the displayName from Alexa
      const matchingProfile = profiles.find(p => p.name === hubState.displayName);
      if (matchingProfile && matchingProfile.visitorId !== activeProfile) {
        setActiveProfile(matchingProfile.visitorId);
      }
    }
    
    // Update mic status based on privacy settings
    if (hubState?.privacy?.microphoneEnabled === false) {
      setMicStatus('muted');
    } else if (hubState?.lastAction === 'MORNING_ROUTINE_STARTED') {
      setMicStatus('processing');
      setTimeout(() => setMicStatus('idle'), 2000);
    }
  }, [hubState, profiles]);

  // Handle user/profile switch from UI
  const handleSwitchProfile = async (profile) => {
    setActiveProfile(profile.visitorId);
    
    await updateHubState({
      displayName: profile.name,
      lastAction: 'SWITCH_PROFILE'
    });
  };

  const handleSimulateNoise = () => {
    setMicStatus('listening');
    setTimeout(() => setMicStatus('error'), 2000);
    setTimeout(() => setMicStatus('idle'), 4000);
  };

  const handleTriggerError = () => {
    setMicStatus('error');
    setTimeout(() => setMicStatus('idle'), 2000);
  };

  const handleRoutineSelect = async (routine) => {
    setSelectedRoutine(routine);
    setMicStatus('processing');
    
    // Simulate Alexa task execution via backend
    const result = await simulateTask(routine.id, routine.title);
    
    if (result && result.ok) {
      // Show Alexa simulation dialog
      setAlexaSimulation({
        taskTitle: routine.title,
        taskIcon: routine.icon,
        utterance: result.utterance,
        response: result.alexaResponse,
        timestamp: new Date().toISOString()
      });
      
      // Auto-hide after 8 seconds
      setTimeout(() => {
        setAlexaSimulation(null);
      }, 8000);
    }
    
    setTimeout(() => setMicStatus('idle'), 1500);
  };

  // Handle removing item from grocery list (from any Alexa user)
  const handleRemoveGroceryItem = async (itemId, visitorId) => {
    // For now, clear the item from the specific user's list
    // This would need a more sophisticated endpoint to remove individual items
    console.log(`[App] Remove grocery item: ${itemId} from ${visitorId}`);
  };

  // Handle privacy toggle
  const handleToggleMicrophone = async () => {
    const currentStatus = hubState?.privacy?.microphoneEnabled ?? true;
    await updateHubState({
      activeTile: 'privacy_dashboard',
      lastAction: 'TOGGLE_MICROPHONE',
      privacy: {
        ...hubState?.privacy,
        microphoneEnabled: !currentStatus
      }
    });
    setMicStatus(!currentStatus ? 'idle' : 'muted');
  };

  // Handle delete history
  const handleDeleteHistory = async () => {
    await deleteVoiceHistory();
    await updateHubState({
      activeTile: 'privacy_dashboard',
      lastAction: 'DELETE_HISTORY',
      privacy: {
        ...hubState?.privacy,
        lastHistoryDelete: new Date().toISOString()
      }
    });
  };

  // Handle toggle voice history recording
  const handleToggleVoiceHistory = async (enabled) => {
    await toggleVoiceHistory(enabled);
  };

  // Handle delete single history entry
  const handleDeleteHistoryEntry = async (entryId, visitorId) => {
    await deleteHistoryEntry(entryId, visitorId);
  };

  // Get greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  // Get mic enabled status from privacy settings
  const isMicEnabled = hubState?.privacy?.microphoneEnabled !== false;

  return (
    <Layout
      activeUser={activeUser ? { name: activeUser.name, avatar: activeUser.avatar } : { name: 'Guest', avatar: '👤' }}
      micStatus={micStatus}
      micEnabled={isMicEnabled}
      onSimulateNoise={handleSimulateNoise}
      onTriggerError={handleTriggerError}
    >
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem' }}>
        
        {/* Alexa Simulation Modal - Shows what Alexa would say */}
        {alexaSimulation && (
          <div 
            className="animate-slide-up"
            style={{
              position: 'fixed',
              top: '20px',
              right: '20px',
              width: '380px',
              background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
              borderRadius: '16px',
              padding: '1.5rem',
              boxShadow: '0 10px 40px rgba(0, 0, 0, 0.5), 0 0 60px rgba(0, 149, 255, 0.3)',
              border: '1px solid rgba(0, 149, 255, 0.3)',
              zIndex: 1000
            }}
          >
            {/* Alexa Ring Animation */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              marginBottom: '1rem'
            }}>
              <div style={{
                width: '50px',
                height: '50px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #00d4ff 0%, #0095ff 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                animation: 'pulse 2s infinite',
                boxShadow: '0 0 20px rgba(0, 149, 255, 0.6)'
              }}>
                <span style={{ fontSize: '1.5rem' }}>🔵</span>
              </div>
              <div>
                <div style={{ 
                  fontSize: '0.75rem', 
                  color: '#00d4ff',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  marginBottom: '2px'
                }}>
                  Alexa Simulation
                </div>
                <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                  {alexaSimulation.taskIcon} {alexaSimulation.taskTitle}
                </div>
              </div>
              <button
                onClick={() => setAlexaSimulation(null)}
                style={{
                  marginLeft: 'auto',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontSize: '1.2rem',
                  padding: '4px'
                }}
              >
                ✕
              </button>
            </div>
            
            {/* User Command */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '12px',
              padding: '0.75rem 1rem',
              marginBottom: '0.75rem'
            }}>
              <div style={{ 
                fontSize: '0.7rem', 
                color: 'var(--text-secondary)',
                marginBottom: '4px'
              }}>
                🎤 You said:
              </div>
              <div style={{ 
                color: '#a0e7ff',
                fontStyle: 'italic'
              }}>
                {alexaSimulation.utterance}
              </div>
            </div>
            
            {/* Alexa Response */}
            <div style={{
              background: 'linear-gradient(90deg, rgba(0, 149, 255, 0.1), rgba(0, 212, 255, 0.05))',
              borderRadius: '12px',
              padding: '0.75rem 1rem',
              borderLeft: '3px solid #00d4ff'
            }}>
              <div style={{ 
                fontSize: '0.7rem', 
                color: 'var(--text-secondary)',
                marginBottom: '4px'
              }}>
                🔊 Alexa responds:
              </div>
              <div style={{ 
                color: 'white',
                lineHeight: '1.5'
              }}>
                {alexaSimulation.response}
              </div>
            </div>
            
            {/* Tip */}
            <div style={{
              marginTop: '1rem',
              padding: '0.5rem 0.75rem',
              background: 'rgba(245, 158, 11, 0.1)',
              borderRadius: '8px',
              fontSize: '0.75rem',
              color: 'var(--text-secondary)'
            }}>
              💡 <strong>Tip:</strong> Try this command in the Alexa Developer Console to test!
            </div>
          </div>
        )}
        
        {/* Connection Status Banner */}
        <AlexaStatus 
          isConnected={isConnected}
          isLoading={isLoading}
          error={error}
          lastSync={lastSync}
          hubState={hubState}
          onReset={resetHubState}
        />

        {/* Greeting */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2 className="animate-slide-up" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
            {getGreeting()}, {activeUser?.name || 'Guest'}
          </h2>
          <p className="animate-slide-up" style={{ animationDelay: '0.1s', color: 'var(--text-secondary)' }}>
            {hubState?.lastAction === 'OPEN_HUB' 
              ? '🎤 Alexa just opened your hub!' 
              : hubState?.lastAction === 'MORNING_ROUTINE_STARTED'
              ? '☀️ Morning routine activated!'
              : hubState?.lastAction === 'EVENING_ROUTINE_STARTED'
              ? '🌙 Evening routine activated!'
              : hubState?.lastAction === 'MEDICATION_REMINDER'
              ? '💊 Medication reminder active!'
              : hubState?.lastAction === 'LIGHTS_ON'
              ? '💡 Lights turned on!'
              : hubState?.lastAction === 'LIGHTS_OFF'
              ? '🌑 Lights turned off!'
              : hubState?.lastAction === 'SHOW_PRIVACY'
              ? '🛡️ Privacy dashboard opened!'
              : hubState?.lastAction === 'VIEW_GROCERY_LIST'
              ? '🛒 Grocery list opened!'
              : hubState?.lastAction === 'CONFIRM_ITEM'
              ? '✅ Item added to grocery list!'
              : profiles.length === 0
              ? 'Say "Alexa, open everyday tasks hub" to get started!'
              : 'Here are your tasks for today.'}
          </p>
        </div>

        {/* Profile Switcher - Shows only Alexa-registered profiles */}
        <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <UserSwitcher 
            profiles={profiles}
            activeProfile={activeProfile}
            onSwitchProfile={handleSwitchProfile}
            hubState={hubState}
          />
        </div>

        {/* Morning Routine Result (shows when Alexa triggers routine) */}
        {hubState?.lastAction === 'MORNING_ROUTINE_STARTED' && (
          <div className="glass-panel animate-slide-up" style={{ 
            padding: '1.5rem', 
            marginBottom: '2rem',
            borderLeft: '4px solid var(--accent-primary)',
            background: 'linear-gradient(90deg, rgba(59, 130, 246, 0.1), transparent)'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>☀️</span> Morning Routine Active
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
              <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                <span style={{ fontSize: '1.5rem' }}>💡</span>
                <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem' }}>
                  Lights: <strong>{hubState?.routineResult?.lights || 'On'}</strong>
                </p>
              </div>
              <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                <span style={{ fontSize: '1.5rem' }}>🌡️</span>
                <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem' }}>
                  Thermostat: <strong>{hubState?.routineResult?.thermostat || 22}°</strong>
                </p>
              </div>
              <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                <span style={{ fontSize: '1.5rem' }}>☕</span>
                <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem' }}>
                  Coffee maker started
                </p>
              </div>
              <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                <span style={{ fontSize: '1.5rem' }}>📰</span>
                <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem' }}>
                  News briefing ready
                </p>
              </div>
            </div>
            <p style={{ margin: '1rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              🎤 Say "Alexa, stop" to end the routine
            </p>
          </div>
        )}

        {/* Evening Routine Result (shows when Alexa triggers evening routine) */}
        {hubState?.lastAction === 'EVENING_ROUTINE_STARTED' && (
          <div className="glass-panel animate-slide-up" style={{ 
            padding: '1.5rem', 
            marginBottom: '2rem',
            borderLeft: '4px solid #8b5cf6',
            background: 'linear-gradient(90deg, rgba(139, 92, 246, 0.1), transparent)'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>🌙</span> Evening Routine Active
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
              <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                <span style={{ fontSize: '1.5rem' }}>💡</span>
                <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem' }}>
                  Lights: <strong>Dimmed 30%</strong>
                </p>
              </div>
              <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                <span style={{ fontSize: '1.5rem' }}>🌡️</span>
                <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem' }}>
                  Thermostat: <strong>19°</strong>
                </p>
              </div>
              <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                <span style={{ fontSize: '1.5rem' }}>🔒</span>
                <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem' }}>
                  Doors locked
                </p>
              </div>
              <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                <span style={{ fontSize: '1.5rem' }}>🎵</span>
                <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem' }}>
                  Sleep sounds playing
                </p>
              </div>
            </div>
            <p style={{ margin: '1rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              🎤 Say "Alexa, good night" to complete
            </p>
          </div>
        )}

        {/* Medication Reminder (shows when Alexa triggers medication) */}
        {(hubState?.lastAction === 'MEDICATION_REMINDER' || hubState?.activeTile === 'medication_reminder') && (
          <div className="glass-panel animate-slide-up" style={{ 
            padding: '1.5rem', 
            marginBottom: '2rem',
            borderLeft: '4px solid #ef4444',
            background: 'linear-gradient(90deg, rgba(239, 68, 68, 0.1), transparent)'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>💊</span> Medication Reminder
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '1.2rem' }}>⏰</span>
                  <strong>Morning - 8:00 AM</strong>
                </div>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Vitamin D, Omega-3
                </p>
                <span style={{ display: 'inline-block', marginTop: '0.5rem', padding: '0.2rem 0.5rem', background: 'var(--success)', color: 'white', borderRadius: '4px', fontSize: '0.75rem' }}>
                  ✓ Taken
                </span>
              </div>
              <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '1.2rem' }}>⏰</span>
                  <strong>Evening - 8:00 PM</strong>
                </div>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Blood pressure medication
                </p>
                <span style={{ display: 'inline-block', marginTop: '0.5rem', padding: '0.2rem 0.5rem', background: 'var(--accent-secondary)', color: 'white', borderRadius: '4px', fontSize: '0.75rem' }}>
                  ⏳ Pending
                </span>
              </div>
            </div>
            <p style={{ margin: '1rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              🎤 Say "Alexa, I took my medication" to confirm
            </p>
          </div>
        )}

        {/* Control Lights Panel (shows when Alexa controls lights) */}
        {(hubState?.lastAction === 'LIGHTS_ON' || hubState?.lastAction === 'LIGHTS_OFF' || hubState?.activeTile === 'control_lights') && (
          <div className="glass-panel animate-slide-up" style={{ 
            padding: '1.5rem', 
            marginBottom: '2rem',
            borderLeft: `4px solid ${hubState?.lastAction === 'LIGHTS_ON' ? '#f59e0b' : '#6b7280'}`,
            background: `linear-gradient(90deg, ${hubState?.lastAction === 'LIGHTS_ON' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(107, 114, 128, 0.1)'}, transparent)`
          }}>
            <h3 style={{ margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>{hubState?.lastAction === 'LIGHTS_ON' ? '💡' : '🌑'}</span> 
              Lights {hubState?.lastAction === 'LIGHTS_ON' ? 'On' : 'Off'}
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '1rem' }}>
              {['Living Room', 'Bedroom', 'Kitchen', 'Bathroom'].map((room) => (
                <div key={room} style={{ 
                  padding: '1rem', 
                  background: hubState?.lastAction === 'LIGHTS_ON' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255,255,255,0.05)', 
                  borderRadius: '8px',
                  textAlign: 'center',
                  transition: 'all 0.3s'
                }}>
                  <span style={{ fontSize: '2rem', display: 'block', marginBottom: '0.5rem' }}>
                    {hubState?.lastAction === 'LIGHTS_ON' ? '💡' : '⚫'}
                  </span>
                  <p style={{ margin: 0, fontSize: '0.85rem' }}>{room}</p>
                </div>
              ))}
            </div>
            <p style={{ margin: '1rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              🎤 Say "Alexa, turn {hubState?.lastAction === 'LIGHTS_ON' ? 'off' : 'on'} the lights" to toggle
            </p>
          </div>
        )}

        {/* Privacy Dashboard Panel (shows when Alexa opens privacy) */}
        {(hubState?.lastAction === 'SHOW_PRIVACY' || hubState?.activeTile === 'privacy_dashboard') && (
          <div className="glass-panel animate-slide-up" style={{ 
            padding: '1.5rem', 
            marginBottom: '2rem',
            borderLeft: '4px solid #10b981',
            background: 'linear-gradient(90deg, rgba(16, 185, 129, 0.1), transparent)'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>🛡️</span> Privacy Dashboard
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
              <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>🎤 Microphone</span>
                  <span style={{ 
                    padding: '0.2rem 0.5rem', 
                    background: hubState?.privacy?.microphoneEnabled !== false ? 'var(--success)' : 'var(--error)', 
                    color: 'white', 
                    borderRadius: '4px', 
                    fontSize: '0.75rem' 
                  }}>
                    {hubState?.privacy?.microphoneEnabled !== false ? 'ON' : 'OFF'}
                  </span>
                </div>
              </div>
              <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>📜 Voice History</span>
                  <span style={{ 
                    padding: '0.2rem 0.5rem', 
                    background: hubState?.privacy?.allowVoiceHistory !== false ? 'var(--success)' : 'var(--error)', 
                    color: 'white', 
                    borderRadius: '4px', 
                    fontSize: '0.75rem' 
                  }}>
                    {hubState?.privacy?.allowVoiceHistory !== false ? 'ON' : 'OFF'}
                  </span>
                </div>
              </div>
              <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>🗑️ Last Cleared</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {hubState?.privacy?.lastHistoryDelete 
                      ? new Date(hubState.privacy.lastHistoryDelete).toLocaleDateString() 
                      : 'Never'}
                  </span>
                </div>
              </div>
            </div>
            <p style={{ margin: '1rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              🎤 Say "Alexa, delete my history" to clear voice data
            </p>
          </div>
        )}

        {/* Grocery List Active Panel (shows when Alexa opens grocery list) */}
        {(hubState?.lastAction === 'VIEW_GROCERY_LIST' || hubState?.activeTile === 'grocery_list') && (
          <div className="glass-panel animate-slide-up" style={{ 
            padding: '1.5rem', 
            marginBottom: '2rem',
            borderLeft: '4px solid #f59e0b',
            background: 'linear-gradient(90deg, rgba(245, 158, 11, 0.1), transparent)'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>🛒</span> Grocery List Active
              {groceryItems && groceryItems.length > 0 && (
                <span style={{ 
                  background: 'var(--accent-secondary)', 
                  color: 'white', 
                  padding: '0.2rem 0.6rem', 
                  borderRadius: '12px', 
                  fontSize: '0.8rem' 
                }}>
                  {groceryItems.length} items
                </span>
              )}
            </h3>
            {groceryItems && groceryItems.length > 0 ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {groceryItems.slice(0, 8).map((item, index) => (
                  <span key={item.id || index} style={{ 
                    padding: '0.5rem 1rem', 
                    background: 'rgba(245, 158, 11, 0.15)', 
                    borderRadius: '20px',
                    fontSize: '0.9rem',
                    border: '1px solid rgba(245, 158, 11, 0.3)'
                  }}>
                    {item.item || item}
                  </span>
                ))}
                {groceryItems.length > 8 && (
                  <span style={{ 
                    padding: '0.5rem 1rem', 
                    background: 'rgba(255,255,255,0.1)', 
                    borderRadius: '20px',
                    fontSize: '0.9rem'
                  }}>
                    +{groceryItems.length - 8} more
                  </span>
                )}
              </div>
            ) : (
              <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
                Your grocery list is empty. Add items by voice!
              </p>
            )}
            <p style={{ margin: '1rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              🎤 Say "Alexa, add milk to my grocery list"
            </p>
          </div>
        )}

        {/* Routine Cards - Shows tasks from the hub */}
        <div className="animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <RoutineGrid 
            tasks={tasks} 
            activeUser={activeUser ? { name: activeUser.name, avatar: activeUser.avatar } : null} 
            onRoutineSelect={handleRoutineSelect} 
          />
        </div>

        {/* Phrasing Assistant */}
        {selectedRoutine && (
          <div className="animate-slide-up" style={{ animationDelay: '0.4s' }}>
            <PhrasingAssistant routine={selectedRoutine} />
          </div>
        )}

        {/* Grocery List - Only shows when Alexa adds items */}
        {((groceryItems && groceryItems.length > 0) || hubState?.pendingItem) && (
          <div className="animate-slide-up" style={{ animationDelay: '0.5s' }}>
            <GroceryList 
              items={groceryItems || []}
              pendingItem={hubState?.pendingItem}
              onRemoveItem={handleRemoveGroceryItem}
              onClearAll={clearAllGroceryLists}
              lastAction={hubState?.lastAction}
            />
          </div>
        )}

        {/* Privacy Widget - Synced with Alexa */}
        <div className="animate-slide-up" style={{ animationDelay: '0.6s' }}>
          <PrivacyWidget 
            privacy={hubState?.privacy}
            onToggleMicrophone={handleToggleMicrophone}
            onDeleteHistory={handleDeleteHistory}
          />
        </div>

        {/* Voice History - Shows what Alexa is recording */}
        <div className="animate-slide-up" style={{ animationDelay: '0.7s' }}>
          <VoiceHistory 
            voiceHistory={voiceHistory}
            historyEnabled={hubState?.privacy?.allowVoiceHistory !== false}
            onDeleteEntry={handleDeleteHistoryEntry}
            onDeleteAll={handleDeleteHistory}
            onToggleHistory={handleToggleVoiceHistory}
            onRefresh={fetchVoiceHistory}
          />
        </div>
      </div>
    </Layout>
  );
}

export default App;
