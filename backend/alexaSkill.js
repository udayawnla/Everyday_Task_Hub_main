/**
 * Everyday Tasks Hub - Alexa Skill Lambda Handler
 * 
 * This file contains the Alexa skill logic using ask-sdk-core.
 * Each intent updates the hub state via the backend REST API.
 * 
 * Deployment: This file should be deployed to AWS Lambda
 * 
 * TODO: Update BACKEND_URL to your production backend URL when deploying
 */

const Alexa = require('ask-sdk-core');

// =============================================================================
// CONFIGURATION
// =============================================================================

// Backend API URL - TODO: Update this to your production URL when deploying
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001';

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Extracts userId from Alexa request envelope
 * @param {Object} handlerInput - Alexa handler input
 * @returns {string} User ID
 */
function getUserId(handlerInput) {
  return handlerInput.requestEnvelope.context.System.user.userId;
}

/**
 * Gets the person ID if voice recognition is enabled (Alexa Voice Profiles)
 * @param {Object} handlerInput - Alexa handler input
 * @returns {string|null} Person ID or null
 */
function getPersonId(handlerInput) {
  try {
    return handlerInput.requestEnvelope.context.System.person?.personId || null;
  } catch (e) {
    return null;
  }
}

/**
 * Makes HTTP requests to the backend API
 * Uses dynamic import for node-fetch (ESM module)
 * @param {string} url - Full URL to call
 * @param {Object} options - Fetch options
 * @returns {Promise<Object>} Response data
 */
async function fetchAPI(url, options = {}) {
  // Dynamic import for node-fetch (v3+ is ESM only)
  const fetch = (await import('node-fetch')).default;
  
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    });
    return await response.json();
  } catch (error) {
    console.error('[Alexa] API Error:', error);
    throw error;
  }
}

/**
 * Updates hub state by calling backend POST /hub/state
 * @param {string} userId - User's unique identifier
 * @param {Object} partialState - Partial state to merge
 * @param {string} displayName - Optional display name for the user
 * @param {string} utterance - Optional: what the user actually said
 * @param {string} response - Optional: what Alexa responded
 * @returns {Promise<Object>} Updated state or null on error
 */
async function updateHubState(userId, partialState, displayName = null, utterance = null, response = null) {
  try {
    const body = {
      userId: userId,
      state: {
        ...partialState,
        lastUtterance: utterance,
        lastResponse: response
      }
    };
    
    if (displayName) {
      body.displayName = displayName;
    }
    
    const result = await fetchAPI(`${BACKEND_URL}/hub/state`, {
      method: 'POST',
      body: JSON.stringify(body)
    });
    
    console.log(`[Alexa] Updated hub state for user: ${userId}`);
    return result.state;
  } catch (error) {
    console.error(`[Alexa] Failed to update hub state for user: ${userId}`, error);
    // Return null but don't crash the skill
    return null;
  }
}

/**
 * Registers a profile name for the user
 * @param {string} userId - User's unique identifier
 * @param {string} name - Display name (e.g., "Mom", "Dad")
 */
async function registerProfile(userId, name) {
  try {
    await fetchAPI(`${BACKEND_URL}/hub/profile/register`, {
      method: 'POST',
      body: JSON.stringify({ userId, name })
    });
    console.log(`[Alexa] Registered profile: ${name} for user: ${userId}`);
  } catch (error) {
    console.error(`[Alexa] Failed to register profile:`, error);
  }
}

/**
 * Gets current hub state from backend GET /hub/state/:userId
 * @param {string} userId - User's unique identifier
 * @returns {Promise<Object>} Hub state or null on error
 */
async function getHubState(userId) {
  try {
    const state = await fetchAPI(`${BACKEND_URL}/hub/state/${encodeURIComponent(userId)}`);
    console.log(`[Alexa] Fetched hub state for user: ${userId}`);
    return state;
  } catch (error) {
    console.error(`[Alexa] Failed to fetch hub state for user: ${userId}`, error);
    return null;
  }
}

// =============================================================================
// INTENT HANDLERS
// =============================================================================

/**
 * LaunchRequest Handler
 * Triggered when user says: "Alexa, open Everyday Tasks Hub"
 */
const LaunchRequestHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'LaunchRequest';
  },
  async handle(handlerInput) {
    const userId = getUserId(handlerInput);
    const speakOutput = "Welcome to the Everyday Tasks Hub. You can say, 'start my morning routine', 'open my grocery list', or 'show privacy settings'.";
    
    // Update hub state with actual utterance and response
    await updateHubState(userId, {
      activeTile: 'home',
      lastAction: 'OPEN_HUB',
      debugInfo: {
        lastAlexaRequest: 'LaunchRequest'
      }
    }, null, '"Alexa, open everyday tasks hub"', speakOutput);
    
    return handlerInput.responseBuilder
      .speak(speakOutput)
      .reprompt(speakOutput)
      .getResponse();
  }
};

/**
 * StartMorningRoutineIntent Handler
 * Triggered when user says: "start my morning routine", "Alexa, I'm leaving"
 */
const StartMorningRoutineIntentHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && Alexa.getIntentName(handlerInput.requestEnvelope) === 'StartMorningRoutineIntent';
  },
  async handle(handlerInput) {
    const userId = getUserId(handlerInput);
    const speakOutput = "Starting your morning routine. Turning off lights, setting thermostat to 20 degrees, and reminding you not to forget your keys.";
    
    // Simulate morning routine results
    await updateHubState(userId, {
      activeTile: 'morning_routine',
      lastAction: 'MORNING_ROUTINE_STARTED',
      routineResult: {
        lights: 'off',
        thermostat: 20,
        reminder: "Don't forget your keys."
      },
      debugInfo: {
        lastAlexaRequest: 'StartMorningRoutineIntent'
      }
    }, null, '"Start my morning routine"', speakOutput);
    
    return handlerInput.responseBuilder
      .speak(speakOutput)
      .reprompt("Is there anything else you'd like me to help with?")
      .getResponse();
  }
};

/**
 * AddGroceryItemIntent Handler
 * Triggered when user says: "add tomatoes", "add milk to my grocery list"
 * This sets pendingItem and asks for confirmation
 */
const AddGroceryItemIntentHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && Alexa.getIntentName(handlerInput.requestEnvelope) === 'AddGroceryItemIntent';
  },
  async handle(handlerInput) {
    const userId = getUserId(handlerInput);
    
    // Get the item from the slot
    const itemSlot = Alexa.getSlotValue(handlerInput.requestEnvelope, 'Item');
    const item = itemSlot || 'item';
    
    const speakOutput = `Did you want to add ${item} to your grocery list?`;
    
    // Update hub state with pending item (not added yet, awaiting confirmation)
    await updateHubState(userId, {
      activeTile: 'grocery_list',
      lastAction: 'ADD_ITEM',
      pendingItem: item,
      debugInfo: {
        lastAlexaRequest: 'AddGroceryItemIntent',
        pendingItemValue: item
      }
    }, null, `"Add ${item} to my grocery list"`, speakOutput);
    
    return handlerInput.responseBuilder
      .speak(speakOutput)
      .reprompt(`Say yes to confirm adding ${item}, or no to cancel.`)
      .getResponse();
  }
};

/**
 * ConfirmAddItemIntent Handler (Yes Intent)
 * Triggered when user says: "yes", "that's right", "confirm"
 * Confirms adding the pending item to grocery list
 */
const ConfirmAddItemIntentHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && (Alexa.getIntentName(handlerInput.requestEnvelope) === 'ConfirmAddItemIntent'
          || Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.YesIntent');
  },
  async handle(handlerInput) {
    const userId = getUserId(handlerInput);
    
    // Fetch current state to get pendingItem
    const currentState = await getHubState(userId);
    
    if (!currentState || !currentState.pendingItem) {
      return handlerInput.responseBuilder
        .speak("I'm not sure what you want to confirm. Try saying 'add tomatoes' first.")
        .reprompt("What would you like to add to your grocery list?")
        .getResponse();
    }
    
    const item = currentState.pendingItem;
    const updatedGroceryList = [...(currentState.groceryList || []), item];
    
    const speakOutput = `${item} has been added to your grocery list.`;
    
    // Update hub state: add item to list, clear pending
    await updateHubState(userId, {
      activeTile: 'grocery_list',
      lastAction: 'CONFIRM_ITEM',
      groceryList: updatedGroceryList,
      pendingItem: null,
      debugInfo: {
        lastAlexaRequest: 'ConfirmAddItemIntent',
        confirmedItem: item
      }
    }, null, `"Yes" (confirmed adding ${item})`, speakOutput);
    
    return handlerInput.responseBuilder
      .speak(speakOutput)
      .reprompt("Would you like to add anything else?")
      .getResponse();
  }
};

/**
 * Deny/Cancel adding item
 * Triggered when user says: "no", "cancel", "never mind"
 */
const DenyAddItemIntentHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.NoIntent';
  },
  async handle(handlerInput) {
    const userId = getUserId(handlerInput);
    
    // Clear pending item
    await updateHubState(userId, {
      pendingItem: null,
      lastAction: 'CANCEL_ITEM',
      debugInfo: {
        lastAlexaRequest: 'AMAZON.NoIntent'
      }
    });

    const speakOutput = "Okay, I won't add that. What else can I help you with?";
    
    return handlerInput.responseBuilder
      .speak(speakOutput)
      .reprompt("You can say 'add milk' to add an item, or 'start my morning routine'.")
      .getResponse();
  }
};

/**
 * SwitchProfileIntent Handler
 * Triggered when user says: "switch to mom's profile", "I'm dad", "call me Mom"
 * This also registers the profile so it shows up in the frontend
 */
const SwitchProfileIntentHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && Alexa.getIntentName(handlerInput.requestEnvelope) === 'SwitchProfileIntent';
  },
  async handle(handlerInput) {
    const userId = getUserId(handlerInput);
    
    // Get the profile from the slot
    const profileSlot = Alexa.getSlotValue(handlerInput.requestEnvelope, 'Profile');
    const profile = (profileSlot || 'User').trim();
    
    // Capitalize first letter for display
    const displayName = profile.charAt(0).toUpperCase() + profile.slice(1).toLowerCase();
    
    // Register the profile so it shows in frontend
    await registerProfile(userId, displayName);
    
    const speakOutput = `Hi ${displayName}! I've set up your profile. Your tasks hub is now personalized for you.`;
    
    // Update hub state with the new profile
    await updateHubState(userId, {
      profile: profile.toLowerCase(),
      displayName: displayName,
      lastAction: 'SWITCH_PROFILE',
      debugInfo: {
        lastAlexaRequest: 'SwitchProfileIntent',
        requestedProfile: profile
      }
    }, displayName, `"Call me ${displayName}"`, speakOutput);
    
    return handlerInput.responseBuilder
      .speak(speakOutput)
      .reprompt("What would you like to do? You can start your morning routine or manage your grocery list.")
      .getResponse();
  }
};

/**
 * OpenPrivacyDashboardIntent Handler
 * Triggered when user says: "show privacy dashboard", "open privacy settings"
 */
const OpenPrivacyDashboardIntentHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && Alexa.getIntentName(handlerInput.requestEnvelope) === 'OpenPrivacyDashboardIntent';
  },
  async handle(handlerInput) {
    const userId = getUserId(handlerInput);
    const speakOutput = "Here are your privacy controls. You can say 'turn microphone off' or 'delete my history'.";
    
    // Update hub state
    await updateHubState(userId, {
      activeTile: 'privacy_dashboard',
      lastAction: 'OPEN_PRIVACY_DASHBOARD',
      debugInfo: {
        lastAlexaRequest: 'OpenPrivacyDashboardIntent'
      }
    }, null, '"Show privacy settings"', speakOutput);
    
    return handlerInput.responseBuilder
      .speak(speakOutput)
      .reprompt("Would you like to turn the microphone on or off, or delete your history?")
      .getResponse();
  }
};

/**
 * ToggleMicrophoneIntent Handler
 * Triggered when user says: "turn microphone off", "mute microphone", "turn microphone on"
 */
const ToggleMicrophoneIntentHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && Alexa.getIntentName(handlerInput.requestEnvelope) === 'ToggleMicrophoneIntent';
  },
  async handle(handlerInput) {
    const userId = getUserId(handlerInput);
    
    // Get the status from the slot (on/off)
    const statusSlot = Alexa.getSlotValue(handlerInput.requestEnvelope, 'Status');
    const status = (statusSlot || 'off').toLowerCase();
    const micEnabled = status === 'on';
    
    const speakOutput = micEnabled 
      ? "Microphone turned on." 
      : "Microphone turned off.";
    
    // Update hub state
    await updateHubState(userId, {
      activeTile: 'privacy_dashboard',
      lastAction: 'TOGGLE_MICROPHONE',
      privacy: {
        microphoneEnabled: micEnabled
      },
      debugInfo: {
        lastAlexaRequest: 'ToggleMicrophoneIntent',
        microphoneStatus: status
      }
    }, null, `"Turn microphone ${status}"`, speakOutput);
    
    return handlerInput.responseBuilder
      .speak(speakOutput)
      .reprompt("Is there anything else you'd like to adjust?")
      .getResponse();
  }
};

/**
 * DeleteHistoryIntent Handler
 * Triggered when user says: "delete my voice history", "clear my history"
 */
const DeleteHistoryIntentHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && Alexa.getIntentName(handlerInput.requestEnvelope) === 'DeleteHistoryIntent';
  },
  async handle(handlerInput) {
    const userId = getUserId(handlerInput);
    const speakOutput = "Your voice history has been cleared from this hub.";
    
    // Simulate history deletion
    await updateHubState(userId, {
      activeTile: 'privacy_dashboard',
      lastAction: 'DELETE_HISTORY',
      privacy: {
        lastHistoryDelete: new Date().toISOString()
      },
      debugInfo: {
        lastAlexaRequest: 'DeleteHistoryIntent'
      }
    }, null, '"Delete my voice history"', speakOutput);
    
    return handlerInput.responseBuilder
      .speak(speakOutput)
      .reprompt("Is there anything else you'd like me to help with?")
      .getResponse();
  }
};

/**
 * OpenGroceryListIntent Handler
 * Triggered when user says: "open my grocery list", "show grocery list"
 */
const OpenGroceryListIntentHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && Alexa.getIntentName(handlerInput.requestEnvelope) === 'OpenGroceryListIntent';
  },
  async handle(handlerInput) {
    const userId = getUserId(handlerInput);
    
    // Fetch current state to get grocery list
    const currentState = await getHubState(userId);
    const groceryList = currentState?.groceryList || [];
    
    let speakOutput;
    if (groceryList.length === 0) {
      speakOutput = "Your grocery list is empty. Say 'add milk' to add an item.";
    } else {
      const itemsText = groceryList.join(', ');
      speakOutput = `Your grocery list has ${groceryList.length} item${groceryList.length > 1 ? 's' : ''}: ${itemsText}. Would you like to add anything else?`;
    }
    
    // Update hub state
    await updateHubState(userId, {
      activeTile: 'grocery_list',
      lastAction: 'VIEW_GROCERY_LIST',
      debugInfo: {
        lastAlexaRequest: 'OpenGroceryListIntent'
      }
    }, null, '"Show my grocery list"', speakOutput);
    
    return handlerInput.responseBuilder
      .speak(speakOutput)
      .reprompt("Say 'add' followed by an item name to add it to your list.")
      .getResponse();
  }
};

/**
 * StartEveningRoutineIntent Handler
 * Triggered when user says: "start my evening routine", "good night", "bedtime"
 */
const StartEveningRoutineIntentHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && Alexa.getIntentName(handlerInput.requestEnvelope) === 'StartEveningRoutineIntent';
  },
  async handle(handlerInput) {
    const userId = getUserId(handlerInput);
    const speakOutput = "Starting your evening routine. Dimming lights to 30 percent, setting thermostat to 19 degrees, locking all doors, and playing sleep sounds.";
    
    // Update hub state with evening routine
    await updateHubState(userId, {
      activeTile: 'evening_routine',
      lastAction: 'EVENING_ROUTINE_STARTED',
      routineResult: {
        lights: 'dimmed',
        thermostat: 19,
        doors: 'locked',
        sounds: 'sleep sounds'
      },
      debugInfo: {
        lastAlexaRequest: 'StartEveningRoutineIntent'
      }
    }, null, '"Start my evening routine"', speakOutput);
    
    return handlerInput.responseBuilder
      .speak(speakOutput)
      .reprompt("Say 'good night' when you're ready to sleep.")
      .getResponse();
  }
};

/**
 * MedicationReminderIntent Handler
 * Triggered when user says: "check my medications", "medication reminder", "what medications do I need"
 */
const MedicationReminderIntentHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && Alexa.getIntentName(handlerInput.requestEnvelope) === 'MedicationReminderIntent';
  },
  async handle(handlerInput) {
    const userId = getUserId(handlerInput);
    const speakOutput = "Here are your medication reminders. Morning medications: Vitamin D and Omega 3, marked as taken. Evening medication: Blood pressure medication at 8 PM, pending. Say 'I took my medication' to confirm.";
    
    // Update hub state
    await updateHubState(userId, {
      activeTile: 'medication_reminder',
      lastAction: 'MEDICATION_REMINDER',
      medicationStatus: {
        morning: { name: 'Vitamin D, Omega-3', time: '8:00 AM', taken: true },
        evening: { name: 'Blood pressure medication', time: '8:00 PM', taken: false }
      },
      debugInfo: {
        lastAlexaRequest: 'MedicationReminderIntent'
      }
    }, null, '"Check my medications"', speakOutput);
    
    return handlerInput.responseBuilder
      .speak(speakOutput)
      .reprompt("Would you like me to set a reminder for your evening medication?")
      .getResponse();
  }
};

/**
 * ControlLightsIntent Handler
 * Triggered when user says: "turn on the lights", "turn off the lights", "lights on", "lights off"
 */
const ControlLightsIntentHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && Alexa.getIntentName(handlerInput.requestEnvelope) === 'ControlLightsIntent';
  },
  async handle(handlerInput) {
    const userId = getUserId(handlerInput);
    
    // Get the status from the slot (on/off)
    const statusSlot = Alexa.getSlotValue(handlerInput.requestEnvelope, 'OnOff');
    const status = (statusSlot || 'on').toLowerCase();
    const lightsOn = status === 'on';
    
    // Get room if specified
    const roomSlot = Alexa.getSlotValue(handlerInput.requestEnvelope, 'Room');
    const room = roomSlot ? roomSlot.toLowerCase() : 'all';
    
    const roomText = room === 'all' ? 'all' : `the ${room}`;
    const speakOutput = lightsOn 
      ? `Turning on ${roomText} lights.`
      : `Turning off ${roomText} lights.`;
    
    // Update hub state
    await updateHubState(userId, {
      activeTile: 'control_lights',
      lastAction: lightsOn ? 'LIGHTS_ON' : 'LIGHTS_OFF',
      lightsState: {
        livingRoom: lightsOn,
        bedroom: lightsOn,
        kitchen: lightsOn,
        bathroom: lightsOn,
        targetRoom: room
      },
      debugInfo: {
        lastAlexaRequest: 'ControlLightsIntent',
        lightsStatus: status,
        room: room
      }
    }, null, `"Turn ${status} the ${room} lights"`, speakOutput);
    
    return handlerInput.responseBuilder
      .speak(speakOutput)
      .reprompt("Would you like to control any other lights?")
      .getResponse();
  }
};

/**
 * ShowPrivacyIntent Handler
 * Triggered when user says: "show privacy", "privacy settings", "open privacy dashboard"
 */
const ShowPrivacyIntentHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && Alexa.getIntentName(handlerInput.requestEnvelope) === 'ShowPrivacyIntent';
  },
  async handle(handlerInput) {
    const userId = getUserId(handlerInput);
    
    // Fetch current privacy state
    const currentState = await getHubState(userId);
    const privacy = currentState?.privacy || {};
    
    const micStatus = privacy.microphoneEnabled !== false ? 'on' : 'off';
    const historyStatus = privacy.allowVoiceHistory !== false ? 'enabled' : 'disabled';
    
    const speakOutput = `Here are your privacy settings. Microphone is ${micStatus}. Voice history is ${historyStatus}. You can say "turn microphone off" or "delete my history" to make changes.`;
    
    // Update hub state
    await updateHubState(userId, {
      activeTile: 'privacy_dashboard',
      lastAction: 'SHOW_PRIVACY',
      debugInfo: {
        lastAlexaRequest: 'ShowPrivacyIntent'
      }
    }, null, '"Show privacy settings"', speakOutput);
    
    return handlerInput.responseBuilder
      .speak(speakOutput)
      .reprompt("Would you like to change any privacy settings?")
      .getResponse();
  }
};

// =============================================================================
// BUILT-IN INTENT HANDLERS
// =============================================================================

/**
 * Help Intent Handler
 */
const HelpIntentHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.HelpIntent';
  },
  handle(handlerInput) {
    const speakOutput = "I can help you manage your everyday tasks. Try saying 'start my morning routine', 'add milk to my grocery list', 'switch to mom profile', or 'show privacy settings'.";

    return handlerInput.responseBuilder
      .speak(speakOutput)
      .reprompt(speakOutput)
      .getResponse();
  }
};

/**
 * Cancel and Stop Intent Handler
 */
const CancelAndStopIntentHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && (Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.CancelIntent'
          || Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.StopIntent');
  },
  handle(handlerInput) {
    const speakOutput = 'Goodbye! Your tasks hub is always here when you need it.';

    return handlerInput.responseBuilder
      .speak(speakOutput)
      .getResponse();
  }
};

/**
 * Fallback Intent Handler
 */
const FallbackIntentHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.FallbackIntent';
  },
  handle(handlerInput) {
    const speakOutput = "Sorry, I didn't understand that. You can say 'help' to learn what I can do.";

    return handlerInput.responseBuilder
      .speak(speakOutput)
      .reprompt("Try saying 'start my morning routine' or 'add milk to my grocery list'.")
      .getResponse();
  }
};

/**
 * Session Ended Request Handler
 */
const SessionEndedRequestHandler = {
  canHandle(handlerInput) {
    return Alexa.getRequestType(handlerInput.requestEnvelope) === 'SessionEndedRequest';
  },
  handle(handlerInput) {
    console.log(`[Alexa] Session ended: ${JSON.stringify(handlerInput.requestEnvelope)}`);
    return handlerInput.responseBuilder.getResponse();
  }
};

/**
 * Generic Error Handler
 */
const ErrorHandler = {
  canHandle() {
    return true;
  },
  handle(handlerInput, error) {
    console.error(`[Alexa] Error handled: ${error.message}`);
    console.error(`[Alexa] Error stack: ${error.stack}`);
    
    const speakOutput = "Sorry, I had trouble processing that request. Please try again.";

    return handlerInput.responseBuilder
      .speak(speakOutput)
      .reprompt("What would you like to do?")
      .getResponse();
  }
};

// =============================================================================
// SKILL BUILDER - LAMBDA HANDLER EXPORT
// =============================================================================

/**
 * This is the entry point for AWS Lambda
 * The order of handlers matters - they are checked in order
 */
exports.handler = Alexa.SkillBuilders.custom()
  .addRequestHandlers(
    LaunchRequestHandler,
    StartMorningRoutineIntentHandler,
    StartEveningRoutineIntentHandler,
    MedicationReminderIntentHandler,
    ControlLightsIntentHandler,
    ShowPrivacyIntentHandler,
    AddGroceryItemIntentHandler,
    ConfirmAddItemIntentHandler,
    DenyAddItemIntentHandler,
    SwitchProfileIntentHandler,
    OpenPrivacyDashboardIntentHandler,
    ToggleMicrophoneIntentHandler,
    DeleteHistoryIntentHandler,
    OpenGroceryListIntentHandler,
    HelpIntentHandler,
    CancelAndStopIntentHandler,
    FallbackIntentHandler,
    SessionEndedRequestHandler
  )
  .addErrorHandlers(ErrorHandler)
  .lambda();
