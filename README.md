# AI Study & Focus Intelligence System

This is a complete production-ready full-stack project built with React, Node.js + Express, and Python Flask. 
It analyzes your study sessions to generate actionable insights using a Scikit-Learn KMeans AI engine, and securely falls back to rule-based insights if the AI module is offline.

---

## 🧱 Project Structure Setup

1. **MongoDB**: Ensure you have MongoDB running locally on `mongodb://127.0.0.1:27017` (Default port). You can use MongoDB Compass.
2. The project contains three distinct services running on different ports:
   * **Frontend**: `http://localhost:5173`
   * **Backend**: `http://localhost:5000`
   * **AI Engine**: `http://localhost:5001`

---

## 🚀 How to Run the Application

You will need to open 3 separate terminal tabs/windows, one for each service.

### 1. Start the Backend (Node.js)
Open a terminal in the root directory and run:
```bash
cd backend
# If dependencies aren't installed yet: npm install
npm start
# or to just run it: node server.js
```
*It should say "Backend server running on http://localhost:5000" and "Connected to MongoDB".*

### 2. Start the AI Engine (Python Flask)
Open another terminal in the root directory and run:
```bash
cd ai-engine
# Create a virtual environment
python -m venv venv

# Activate it (Windows):
venv\Scripts\activate
# Activate it (Mac/Linux):
# source venv/bin/activate

# Install dependencies (Flask, scikit-learn, etc)
pip install -r requirements.txt

# Run the AI server
python app.py
```
*It should say "* Running on http://127.0.0.1:5001".*

### 3. Start the Frontend (React Vite)
Open a third terminal in the root directory and run:
```bash
cd frontend
# If dependencies aren't installed yet: npm install
npm run dev
```
*Click the `http://localhost:5173` link or open it in your browser.*

---

## 🧪 Sample Test Data (To populate insights)

If you'd like to quickly test the AI engines and rule-based fallbacks without manually typing out sessions, you can open a new terminal and run these `curl` commands to populate your database with dummy data.

```bash
# Morning Math Session
curl -X POST http://localhost:5000/api/sessions \
-H "Content-Type: application/json" \
-d '{"subject": "Math", "sessionType": "deep work", "duration": 45, "startTime": "2026-04-18T09:00:00Z", "focusScore": 8, "distractionCount": 1}'

# Afternoon Physics Session
curl -X POST http://localhost:5000/api/sessions \
-H "Content-Type: application/json" \
-d '{"subject": "Physics", "sessionType": "revision", "duration": 60, "startTime": "2026-04-18T14:30:00Z", "focusScore": 7, "distractionCount": 4}'

# Night Computer Science Session
curl -X POST http://localhost:5000/api/sessions \
-H "Content-Type: application/json" \
-d '{"subject": "Computer Science", "sessionType": "deep work", "duration": 120, "startTime": "2026-04-18T22:00:00Z", "focusScore": 9, "distractionCount": 0}'

# Short Evening Lit Session
curl -X POST http://localhost:5000/api/sessions \
-H "Content-Type: application/json" \
-d '{"subject": "Literature", "sessionType": "casual", "duration": 25, "startTime": "2026-04-18T18:00:00Z", "focusScore": 5, "distractionCount": 8}'
```

---

## ⚙️ AI Failure & Fallback Simulation

An important feature of this architecture is the **Backend Resilience**. 
To test the fallback capability:
1. Terminate the AI Engine terminal (Ctrl+C).
2. Go to the web app's `AI Insights` page.
3. The insights should still load effortlessly using the internal Rule-Based Engine.
4. You will see a red badge saying "Rule-Based Engine" instead of "AI Engine Active".

## ✨ Aesthetics Note

The frontend has been built primarily using modern HTML+CSS Glassmorphism UI trends, using custom Google Fonts (`Outfit`), dynamic micro-animations, and high-quality tailored color palettes as per standards. No Tailwind was used.
