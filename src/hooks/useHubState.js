/**
 * Custom React Hook for Hub State Management
 * Automatically syncs with the backend API
 * No external configuration needed - works out of the box!
 */

import { useState, useEffect, useCallback } from 'react';

// Backend URL - automatically uses localhost for development
const BACKEND_URL = 'https://everydaysmarthubserver-production.up.railway.app';

// Default user ID - can be changed via the app
const DEFAULT_USER_ID = 'demo-user';

// Polling interval in milliseconds (how often to check for Alexa updates)
const POLL_INTERVAL = 2000;

/**
 * Custom hook to manage hub state with backend sync
 * @param {string} userId - User identifier
 * @returns {Object} Hub state and control functions
 */
export function useHubState(userId = DEFAULT_USER_ID) {
  const [hubState, setHubState] = useState(null);
  const [profiles, setProfiles] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [voiceHistory, setVoiceHistory] = useState([]);
  const [groceryItems, setGroceryItems] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastSync, setLastSync] = useState(null);

  // Fetch hub state from backend
  const fetchHubState = useCallback(async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/hub/state/${encodeURIComponent(userId)}`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const data = await response.json();
      setHubState(data);
      setIsConnected(true);
      setError(null);
      setLastSync(new Date());
      return data;
    } catch (err) {
      console.error('[Hub] Failed to fetch state:', err.message);
      setIsConnected(false);
      setError('Cannot connect to backend. Make sure server is running on port 3001.');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  // Fetch registered profiles from backend
  const fetchProfiles = useCallback(async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/hub/profiles`);
      if (!response.ok) return;
      
      const data = await response.json();
      setProfiles(data.profiles || []);
    } catch (err) {
      console.error('[Hub] Failed to fetch profiles:', err.message);
    }
  }, []);

  // Fetch tasks from backend
  const fetchTasks = useCallback(async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/hub/tasks`);
      if (!response.ok) return;
      
      const data = await response.json();
      setTasks(data.tasks || []);
    } catch (err) {
      console.error('[Hub] Failed to fetch tasks:', err.message);
    }
  }, []);

  // Update hub state on backend
  const updateHubState = useCallback(async (partialState) => {
    try {
      const response = await fetch(`${BACKEND_URL}/hub/state`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userId,
          state: partialState
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const data = await response.json();
      if (data.ok && data.state) {
        setHubState(data.state);
        setLastSync(new Date());
      }
      return data;
    } catch (err) {
      console.error('[Hub] Failed to update state:', err.message);
      setError('Failed to update state');
      return null;
    }
  }, [userId]);

  // Reset hub state
  const resetHubState = useCallback(async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/hub/reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      
      const data = await response.json();
      if (data.ok && data.state) {
        setHubState(data.state);
        setLastSync(new Date());
      }
      return data;
    } catch (err) {
      console.error('[Hub] Failed to reset state:', err.message);
      return null;
    }
  }, [userId]);

  // Fetch grocery items from ALL Alexa users
  const fetchGroceryItems = useCallback(async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/hub/grocery/all`);
      if (!response.ok) return null;
      
      const data = await response.json();
      if (data.ok) {
        setGroceryItems(data.items || []);
        console.log(`[Hub] Fetched ${data.items?.length || 0} grocery items`);
      }
      return data;
    } catch (err) {
      console.error('[Hub] Failed to fetch grocery items:', err.message);
      return null;
    }
  }, []);

  // Clear all grocery lists from ALL users
  const clearAllGroceryLists = useCallback(async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/hub/grocery/all`, {
        method: 'DELETE'
      });
      
      const data = await response.json();
      if (data.ok) {
        setGroceryItems([]);
        console.log('[Hub] Cleared all grocery lists');
      }
      return data;
    } catch (err) {
      console.error('[Hub] Failed to clear grocery lists:', err.message);
      return null;
    }
  }, []);

  // Fetch voice history - fetches from ALL Alexa users
  const fetchVoiceHistory = useCallback(async (limit = 50) => {
    try {
      // Fetch history from ALL Alexa users (not just demo-user)
      const response = await fetch(`${BACKEND_URL}/hub/history/all?limit=${limit}`);
      if (!response.ok) return null;
      
      const data = await response.json();
      if (data.ok) {
        setVoiceHistory(data.history || []);
        console.log(`[Hub] Fetched ${data.history?.length || 0} voice history entries`);
      }
      return data;
    } catch (err) {
      console.error('[Hub] Failed to fetch voice history:', err.message);
      return null;
    }
  }, []);

  // Simulate a task from frontend click (mimics Alexa behavior)
  const simulateTask = useCallback(async (taskId, taskTitle) => {
    try {
      const response = await fetch(`${BACKEND_URL}/hub/simulate-task`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userId,
          taskId: taskId,
          taskTitle: taskTitle
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const data = await response.json();
      if (data.ok && data.state) {
        setHubState(data.state);
        setLastSync(new Date());
        console.log(`[Hub] Simulated task: ${taskTitle} (${taskId})`);
        console.log(`[Hub] Alexa would say: "${data.alexaResponse}"`);
        // Refresh voice history to show the simulated command
        fetchVoiceHistory();
        // Refresh grocery items in case the task affected them
        fetchGroceryItems();
      }
      return data;
    } catch (err) {
      console.error('[Hub] Failed to simulate task:', err.message);
      return null;
    }
  }, [userId, fetchVoiceHistory, fetchGroceryItems]);

  // Delete all voice history from ALL Alexa users
  const deleteVoiceHistory = useCallback(async () => {
    try {
      // Delete history from ALL users (not just demo-user)
      const response = await fetch(`${BACKEND_URL}/hub/history/all`, {
        method: 'DELETE'
      });
      
      const data = await response.json();
      if (data.ok) {
        setVoiceHistory([]);
        // Refresh hub state to get updated privacy.lastHistoryDelete
        fetchHubState();
        console.log('[Hub] Deleted all voice history');
      }
      return data;
    } catch (err) {
      console.error('[Hub] Failed to delete voice history:', err.message);
      return null;
    }
  }, [fetchHubState]);

  // Delete a single history entry (uses visitorId from entry)
  const deleteHistoryEntry = useCallback(async (entryId, visitorId = null) => {
    try {
      // Use visitorId from entry if provided, otherwise fall back to userId
      const targetUserId = visitorId || userId;
      const response = await fetch(`${BACKEND_URL}/hub/history/${encodeURIComponent(targetUserId)}/${entryId}`, {
        method: 'DELETE'
      });
      
      const data = await response.json();
      if (data.ok) {
        setVoiceHistory(prev => prev.filter(entry => entry.id !== entryId));
        console.log(`[Hub] Deleted history entry: ${entryId}`);
      }
      return data;
    } catch (err) {
      console.error('[Hub] Failed to delete history entry:', err.message);
      return null;
    }
  }, [userId]);

  // Toggle voice history recording
  const toggleVoiceHistory = useCallback(async (enabled, clearHistory = false) => {
    try {
      const response = await fetch(`${BACKEND_URL}/hub/history/toggle/${encodeURIComponent(userId)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled, clearHistory })
      });
      
      const data = await response.json();
      if (data.ok) {
        // Refresh hub state to get updated privacy settings
        fetchHubState();
        if (clearHistory) {
          setVoiceHistory([]);
        }
      }
      return data;
    } catch (err) {
      console.error('[Hub] Failed to toggle voice history:', err.message);
      return null;
    }
  }, [userId, fetchHubState]);

  // Initial fetch
  useEffect(() => {
    console.log('[Hub] Connecting to backend:', BACKEND_URL);
    fetchHubState();
    fetchProfiles();
    fetchTasks();
    fetchVoiceHistory();
    fetchGroceryItems();
  }, [fetchHubState, fetchProfiles, fetchTasks, fetchVoiceHistory, fetchGroceryItems]);

  // Set up polling to sync with Alexa updates
  useEffect(() => {
    const pollInterval = setInterval(() => {
      fetchHubState();
      fetchProfiles(); // Also check for new profiles
      fetchVoiceHistory(); // Also check for new voice history
      fetchGroceryItems(); // Also check for new grocery items
    }, POLL_INTERVAL);

    return () => clearInterval(pollInterval);
  }, [fetchHubState, fetchProfiles, fetchVoiceHistory, fetchGroceryItems]);

  return {
    // State
    hubState,
    profiles,
    tasks,
    voiceHistory,
    groceryItems,
    isConnected,
    isLoading,
    error,
    lastSync,
    backendUrl: BACKEND_URL, // Expose for debugging
    
    // Actions
    updateHubState,
    resetHubState,
    refreshHubState: fetchHubState,
    refreshProfiles: fetchProfiles,
    
    // Task Simulation
    simulateTask,
    
    // Grocery Actions
    fetchGroceryItems,
    clearAllGroceryLists,
    
    // Voice History Actions
    fetchVoiceHistory,
    deleteVoiceHistory,
    deleteHistoryEntry,
    toggleVoiceHistory
  };
}

export default useHubState;
