# Everyday Tasks Hub - Backend & Alexa Skill

This folder contains the backend API and Alexa skill handler for the Everyday Tasks Hub project.

## Architecture

```
┌─────────────────┐     GET /hub/state/:userId     ┌─────────────────┐
│                 │ ◄──────────────────────────────│                 │
│  React Frontend │                                │  Express Server │
│   (Website)     │                                │   (Backend)     │
│                 │                                │                 │
└─────────────────┘                                └────────▲────────┘
                                                           │
                                                   POST /hub/state
                                                           │
                                                   ┌───────┴────────┐
                                                   │                │
                                                   │  AWS Lambda    │
                                                   │  (Alexa Skill) │
                                                   │                │
                                                   └───────▲────────┘
                                                           │
                                                    Voice Commands
                                                           │
                                                   ┌───────┴────────┐
                                                   │   Alexa App    │
                                                   │   (Phone/Echo) │
                                                   └────────────────┘
```

## Files

| File | Description |
|------|-------------|
| `server.js` | Express.js backend server with REST API |
| `alexaSkill.js` | Alexa skill Lambda handler using ask-sdk-core |
| `interactionModel.json` | Alexa skill interaction model (intents, slots, utterances) |
| `package.json` | Node.js dependencies |

## Quick Start

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Start the Backend Server

```bash
npm start
```

Server runs on `http://localhost:3001`

### 3. Test the API

```bash
# Get hub state for a user
curl http://localhost:3001/hub/state/test-user

# Update hub state
curl -X POST http://localhost:3001/hub/state \
  -H "Content-Type: application/json" \
  -d '{"userId": "test-user", "state": {"activeTile": "grocery_list"}}'

# Reset user state
curl -X POST http://localhost:3001/hub/reset \
  -H "Content-Type: application/json" \
  -d '{"userId": "test-user"}'
```

## API Endpoints

### `GET /hub/state/:userId`
Returns the current hub state for a user. Creates a default state if user doesn't exist.

### `POST /hub/state`
Updates the hub state for a user (partial merge).

**Request Body:**
```json
{
  "userId": "user-123",
  "state": {
    "activeTile": "grocery_list",
    "lastAction": "ADD_ITEM",
    "pendingItem": "milk"
  }
}
```

### `POST /hub/reset`
Resets a user's hub state to defaults.

### `GET /health`
Health check endpoint.

### `GET /hub/users`
Debug endpoint - lists all user IDs (remove in production).

## Hub State Data Model

```javascript
{
  userId: "string",
  activeTile: "home" | "morning_routine" | "grocery_list" | "privacy_dashboard",
  lastAction: "OPEN_HUB" | "MORNING_ROUTINE_STARTED" | "ADD_ITEM" | "CONFIRM_ITEM" | etc.,
  profile: "mom" | "dad" | "student",
  routineResult: {
    lights: "on" | "off" | null,
    thermostat: number | null,
    reminder: string | null
  },
  groceryList: string[],
  pendingItem: string | null,
  privacy: {
    microphoneEnabled: boolean,
    allowVoiceHistory: boolean,
    lastHistoryDelete: string | null
  },
  debugInfo: { ... }
}
```

## Alexa Skill Setup

### 1. Create Skill in Alexa Developer Console

1. Go to [Alexa Developer Console](https://developer.amazon.com/alexa/console/ask)
2. Click "Create Skill"
3. Name: "Everyday Tasks Hub"
4. Model: Custom
5. Hosting: Provision your own (AWS Lambda)

### 2. Import Interaction Model

1. In the skill builder, go to JSON Editor
2. Copy contents of `interactionModel.json` and paste
3. Click "Build Model"

### 3. Deploy Lambda Function

1. Create a new AWS Lambda function (Node.js 18.x)
2. Upload `alexaSkill.js` and `package.json`
3. Run `npm install` in Lambda
4. Set environment variable: `BACKEND_URL=https://your-backend-url.com`
5. Add Alexa Skills Kit trigger
6. Copy the Lambda ARN

### 4. Connect Skill to Lambda

1. In Alexa Developer Console, go to Endpoint
2. Select AWS Lambda ARN
3. Paste your Lambda ARN
4. Save

### 5. Test the Skill

Use the Alexa Developer Console Test tab or your Alexa app:

- "Alexa, open everyday tasks hub"
- "Start my morning routine"
- "Add milk to my grocery list"
- "Yes" (to confirm)
- "Switch to mom's profile"
- "Show privacy dashboard"
- "Turn microphone off"
- "Delete my history"

## Alexa Intents

| Intent | Sample Utterances |
|--------|-------------------|
| LaunchRequest | "Alexa, open everyday tasks hub" |
| StartMorningRoutineIntent | "start my morning routine", "I'm leaving" |
| AddGroceryItemIntent | "add tomatoes", "add milk to my grocery list" |
| ConfirmAddItemIntent | "yes", "that's right", "confirm" |
| OpenGroceryListIntent | "open my grocery list", "what do I need to buy" |
| SwitchProfileIntent | "switch to mom", "I'm dad" |
| OpenPrivacyDashboardIntent | "show privacy settings" |
| ToggleMicrophoneIntent | "turn microphone off" |
| DeleteHistoryIntent | "delete my voice history" |

## Frontend Integration

In your React frontend, poll the backend to get the current hub state:

```javascript
const BACKEND_URL = 'http://localhost:3001';
const USER_ID = 'demo-user'; // Or get from auth

async function fetchHubState() {
  const response = await fetch(`${BACKEND_URL}/hub/state/${USER_ID}`);
  return await response.json();
}

// Poll every 2 seconds
setInterval(async () => {
  const state = await fetchHubState();
  // Update your UI based on state.activeTile, state.groceryList, etc.
}, 2000);
```

## Production TODOs

- [ ] Replace in-memory store with real database (MongoDB, PostgreSQL, DynamoDB)
- [ ] Add authentication/authorization
- [ ] Deploy backend to cloud (AWS, Heroku, Railway, etc.)
- [ ] Use HTTPS for backend
- [ ] Restrict CORS to your frontend domain
- [ ] Remove debug endpoints (`/hub/users`)
- [ ] Add logging service (CloudWatch, etc.)
- [ ] Add rate limiting

## Troubleshooting

**Alexa says "Sorry, I had trouble..."**
- Check Lambda logs in CloudWatch
- Ensure BACKEND_URL environment variable is set correctly
- Make sure backend is accessible from Lambda (use public URL)

**Frontend not updating**
- Check browser console for CORS errors
- Ensure backend is running
- Verify USER_ID matches between frontend and Alexa

**"Did you want to add X?" but confirmation doesn't work**
- Make sure you say "yes" clearly
- Check that AMAZON.YesIntent is mapped to ConfirmAddItemIntent handler
