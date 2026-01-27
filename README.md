# 🏠 Everyday Tasks Hub

A voice-first smart home dashboard that works with Amazon Alexa to provide visual feedback, multi-user profiles, and transparent privacy controls for modern households.

![Everyday Tasks Hub](https://img.shields.io/badge/React-18.x-blue) ![Node.js](https://img.shields.io/badge/Node.js-18+-green) ![Alexa Skills Kit](https://img.shields.io/badge/Alexa-Skills%20Kit-orange)

## 🌟 Features

- **🎤 Real-time Alexa Sync** - Voice commands instantly reflect on the dashboard
- **👥 Multi-User Profiles** - Say "Alexa, call me Mom" to switch profiles
- **🛡️ Privacy Dashboard** - Full transparency over voice history and mic status
- **☀️ Morning/Evening Routines** - Automated smart home routines with visual feedback
- **🛒 Shared Grocery List** - Family members can add items via voice
- **💊 Medication Reminders** - Track and confirm medication schedules
- **💡 Smart Light Control** - Control lights with voice or click

---

## 📋 Prerequisites

Before running this application, ensure you have:

- **Node.js** v18 or higher (v20.19+ or v22.12+ recommended for Vite)
- **npm** v9 or higher
- **Git** installed
- An **Amazon Developer Account** (for Alexa integration)

---

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/udayawnla/Everyday_Task_Hub_main.git
cd Everyday-Task-Hub
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
cd ..
```

### 4. Start the Backend Server (Local Development)

```bash
cd backend
node server.js
```

The backend will run on `http://localhost:3001`

### 5. Start the Frontend (New Terminal)

```bash
npm run dev
```

The frontend will run on `http://localhost:5173` (or next available port)

### 6. Open in Browser

Navigate to `http://localhost:5173` to see the dashboard.

---

## 🌐 Production URLs

| Service | URL |
|---------|-----|
| **Frontend** | Deployed via Vercel/Netlify |
| **Backend API** | `https://everydaysmarthubserver-production.up.railway.app` |

---

## 🎤 Alexa Skill Setup

### Setting Up in Alexa Developer Console

1. Go to [Alexa Developer Console](https://developer.amazon.com/alexa/console/ask)
2. Click **Create Skill**
3. Name: `Everyday Tasks Hub`
4. Model: **Custom**
5. Hosting: **Provision your own** (or Alexa-hosted Node.js)

### Configure the Interaction Model

1. Go to **Build** → **Interaction Model** → **JSON Editor**
2. Paste the contents of `backend/interactionModel.json`
3. Click **Save Model** → **Build Model**

### Deploy the Lambda Code

1. Go to **Code** tab (if using Alexa-hosted)
2. Replace `index.js` with contents of `backend/alexaSkill.js`
3. Update the `BACKEND_URL` to your production backend:
   ```javascript
   const BACKEND_URL = 'https://everydaysmarthubserver-production.up.railway.app';
   ```
4. Click **Deploy**

### Set Environment Variable (AWS Lambda)

If hosting on AWS Lambda directly:
1. Go to Lambda → Configuration → Environment Variables
2. Add: `BACKEND_URL` = `https://everydaysmarthubserver-production.up.railway.app`

---

## 🧪 Testing the Integration

### Test via Alexa Developer Console

1. Go to **Test** tab in Alexa Developer Console
2. Enable **Development** mode
3. Type or speak these commands:

| Command | Expected Result |
|---------|-----------------|
| `open everyday tasks hub` | Welcome message, frontend shows OPEN_HUB |
| `start my morning routine` | Morning routine panel appears |
| `start my evening routine` | Evening routine panel appears |
| `check my medications` | Medication reminder panel appears |
| `turn on the lights` | Light control panel appears |
| `show privacy settings` | Privacy dashboard panel appears |
| `show my grocery list` | Grocery list panel appears |
| `add milk to my grocery list` | Asks for confirmation |
| `yes` | Item added to list |
| `call me Mom` | Profile switches to Mom |

### Test via Frontend

Click any of the 6 task tiles on the dashboard to simulate Alexa commands. The Alexa simulation modal will show what Alexa would say.

---

## 📁 Project Structure

```
demo/
├── src/
│   ├── components/
│   │   ├── Dashboard/
│   │   │   ├── RoutineCard.jsx
│   │   │   └── RoutineGrid.jsx
│   │   ├── Features/
│   │   │   ├── AlexaStatus.jsx
│   │   │   ├── GroceryList.jsx
│   │   │   ├── PhrasingAssistant.jsx
│   │   │   ├── PrivacyWidget.jsx
│   │   │   ├── UserSwitcher.jsx
│   │   │   └── VoiceHistory.jsx
│   │   └── Layout/
│   │       ├── Footer.jsx
│   │       ├── Header.jsx
│   │       └── Layout.jsx
│   ├── hooks/
│   │   └── useHubState.js      # State management & API calls
│   ├── styles/
│   │   ├── animations.css
│   │   └── index.css
│   ├── App.jsx                  # Main application component
│   └── main.jsx                 # Entry point
├── backend/
│   ├── server.js               # Express REST API
│   ├── alexaSkill.js           # Alexa Lambda handler
│   ├── interactionModel.json   # Alexa voice model
│   └── package.json
├── package.json
├── vite.config.js
└── README.md
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/hub/state/:userId` | Get user's hub state |
| POST | `/hub/state` | Update hub state (from Alexa) |
| POST | `/hub/simulate-task` | Simulate task from frontend |
| POST | `/hub/reset` | Reset user state |
| GET | `/hub/profiles` | Get all registered profiles |
| POST | `/hub/profile/register` | Register a new profile |
| GET | `/hub/tasks` | Get default task definitions |
| GET | `/hub/grocery/all` | Get all grocery items |
| DELETE | `/hub/grocery/all` | Clear all grocery lists |
| GET | `/hub/history/all` | Get all voice history |
| DELETE | `/hub/history/all` | Delete all voice history |

---

## 🛠️ Troubleshooting

### Frontend shows "Cannot connect to backend"
- Ensure backend server is running on port 3001
- Check if `BACKEND_URL` in `useHubState.js` is correct

### Alexa commands not syncing to frontend
- Verify `BACKEND_URL` in `alexaSkill.js` points to your production backend
- Check Lambda environment variables in AWS Console
- Ensure the skill is deployed and built

### Blank screen on frontend
- Check browser console for errors
- Run `npm install` to ensure all dependencies are installed
- Verify Node.js version (v20.19+ or v22.12+ recommended)

### Voice commands not recognized
- Rebuild the interaction model in Alexa Console
- Check sample utterances in `interactionModel.json`

---

## 👥 Team

- **Uday Awla** - Project Manager
- **Jatin Bagga** - Developer
- **Sarthak Pruthi** - Developer
- **Vaidehi Garge** - Quality Assurance Software Tester

---

## 📄 License

This project is for educational purposes as part of an Emerging Technology demonstration.

---

## 🙏 Acknowledgments

- Amazon Alexa Skills Kit
- React.js & Vite
- Railway for backend hosting
- Express.js for REST API
