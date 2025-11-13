# Turners Tina — Mission 4 Submission

## Project Overview
Turners Tina is an AI-powered insurance recommendation application. It interacts with users to recommend the most suitable car insurance policy based on their answers.  

**Key Features:**
- Tina introduces herself and asks opt-in permission.
- Dynamic AI-driven questioning (no hardcoded questions).
- Generates personalized insurance recommendations:
  - Mechanical Breakdown Insurance (MBI)
  - Comprehensive Car Insurance
  - Third Party Car Insurance
- Enforces business rules:
  - MBI is not available to trucks or racing cars.
  - Comprehensive is only available for vehicles <10 years old.
- Quick reply buttons for suggested next steps.
- Enter key support for submitting messages.
- Dockerized frontend and backend for easy deployment.

## Folder Structure
```
turners-tina-repo/
├─ client/             # React frontend
│  ├─ src/
│  │  ├─ App.jsx
│  │  └─ style.css
│  ├─ package.json
├─ server/             # Node.js backend
│  ├─ server.js
│  ├─ package.json
├─ docker-compose.yml
├─ .env                # GEMINI_API_KEY, GEMINI_MODEL
```

## Setup Instructions

### 1️⃣ Backend
```bash
cd server
npm install
# create .env with GEMINI_API_KEY and optional GEMINI_MODEL
node server.js
# backend runs on http://localhost:4000
```

### 2️⃣ Frontend
```bash
cd client
npm install
npm run dev
# frontend runs on http://localhost:5173
```

### 3️⃣ Docker (Optional)
```bash
docker-compose up --build
# Backend: localhost:4000
# Frontend: localhost:5173
```

## Testing Tina AI
1. Open frontend URL.
2. Tina will ask:  
   *“I’m Tina. I help you choose the right insurance policy. May I ask a few questions?”*
3. Respond “Yes” or “No”.  
4. Tina will ask follow-up questions dynamically based on user input.  
5. Recommended insurance products are displayed with reasons.  
6. Quick reply buttons appear for suggested next steps.  

## Quick Reference for Features
| Feature                       | Status |
|--------------------------------|--------|
| Dynamic AI questions           | ✅     |
| Opt-in permission              | ✅     |
| Business rule enforcement      | ✅     |
| Quick reply buttons            | ✅     |
| Enter key to send              | ✅     |
| Dockerized frontend & backend | ✅     |

## Show & Tell — 5-Minute Presentation Script

### Slide 1: Introduction (30s)
- Project: **Turners Tina — AI Insurance Consultant**
- Purpose: Help users select the most suitable car insurance using generative AI.
- Highlight: Smart dynamic questioning and policy recommendation.

### Slide 2: Demo UI (1 min)
- Show main chat interface.
- Tina introduction and opt-in permission.
- User types answers in textbox.

### Slide 3: AI Recommendation Flow (1 min)
- Tina asks questions dynamically based on user input.
- Applies business rules:
  - MBI not for trucks/racing cars.
  - Comprehensive only for vehicles <10 years old.
- Shows recommended products with reasons.

### Slide 4: Quick Replies & UX Enhancements (1 min)
- Quick reply buttons appear below the conversation.
- Users can click instead of typing.
- Enter key submits input for better UX.

### Slide 5: Technical Stack & Deployment (1 min)
- **Frontend:** React, Axios
- **Backend:** Node.js, Express, Google Gemini API
- **Containerization:** Docker Compose for frontend + backend
- Easy to deploy anywhere.

### Slide 6: Summary & Next Steps (30s)
- Tina saves conversation context per session.
- Fully functional AI consultant for car insurance.
- Ready for real-world deployment and feedback loops.

## Mission 4 Submission Checklist
- [x] Frontend & backend code
- [x] Styles and quick replies working
- [x] Docker setup included
- [x] Testing instructions provided
- [x] Show & Tell slides/script completed

