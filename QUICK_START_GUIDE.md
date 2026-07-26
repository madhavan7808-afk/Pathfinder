# 🚀 Quick Start: Testing the New Learning Platform

## Prerequisites
- Backend running on port 3000
- ML Service running on port 5000
- Frontend running (npm run dev)
- Database initialized

## Step 1: Start All Services

### Terminal 1 - Backend
```bash
cd backend
npm install  # if not done before
npm start
# Should see: Backend server running on 3000
```

### Terminal 2 - ML Service
```bash
cd ml_service
# Make sure requirements installed
pip install flask scikit-learn numpy
python kmeans_service.py
# Should see: Running on http://127.0.0.1:5000
```

### Terminal 3 - Frontend
```bash
cd frontend
npm install  # if not done before
npm run dev
# Should see dev server running
```

---

## Step 2: Delete Old Database (Fresh Start)

**IMPORTANT**: Delete the old database to load new content with notes and MCQs:

```bash
# Windows PowerShell
Remove-Item "db/pathfinder.db"

# Or Linux/Mac Terminal
rm db/pathfinder.db
```

Restart backend - it will auto-create fresh database with new schema and sample data.

---

## Step 3: Create a Student Profile

1. Go to `http://localhost:5173` (or wherever frontend runs)
2. Fill in the form:
   - **Pretest Score**: 75 (0-100)
   - **Learning Speed**: 40 (minutes per module)
   - **Retention Rate**: 75 (0-100%)
3. Click "Get My Path"
4. You'll see: "Student ID: 1" (or whatever ID assigned)
5. System classifies you as "Steady Pacer" based on ML clustering

---

## Step 4: Start Learning

### On the Study Path Page:
You'll see 7 topics in order:
1. Introduction to ML
2. Linear Regression
3. Logistic Regression  
4. Decision Trees
5. Clustering
6. K-Means
7. Neural Networks

**Click "Start →" on any topic to begin!**

---

## Step 5: Read Notes

**What you'll see:**
- Beautiful notes page with centered reading area
- Dark sidebar on left showing all sections
- Progress bar at top showing % read
- Study tips on the right

**Navigation:**
- Click sidebar items to jump between sections
- Use "Previous" and "Next" buttons
- Progress shows which sections you've read (✓ checkmark)

**Example Learning Path for "Introduction to ML":**
1. What is Machine Learning?
2. Types of ML Problems  
3. The ML Workflow

---

## Step 6: Take the Assessment

**After finishing all notes:**
1. Last button changes from "Next →" to "Start Test →"
2. Click it to go to MCQ test page

**Test Features:**
- 5 questions about the topic
- 4 multiple choice options per question
- Can navigate backward to change answers
- Dots at bottom show which questions answered
- Timer showing how long you've spent

**Example Questions:**
- "Which type of learning learns from labeled examples?"
- "What is Machine Learning?"
- "When should you use X algorithm?"

---

## Step 7: See Your Score

**After clicking "Submit Test →":**

You'll see a results card with:
- **Large Score Circle**: Shows your percentage (e.g., 85%)
- **Correct Count**: "4/5 correct answers"
- **Time Spent**: How long test took
- **Feedback**: Detailed results for each question
- **Next Step**: If passed →  "Continue to Roadmap", If failed → "Retake Test"

**Score Meaning:**
- 80%+ = Excellent ✅
- 60-79% = Good 👍  
- <60% = Keep Practicing 💪

---

## Step 8: Track Your Progress

**Click "Track Progress" button to see:**

### Overall Stats
- Progress circle (0-100%)
- Topics completed count
- Total tests taken

### Current Topic Card
- Skill level (0-100%)
- Improvement trend (↑ or ↓)
- "Review & Retake Test" button

### Skills Grid  
- All topics with skill bars
- Color-coded (green=good, red=needs work)
- Last updated date for each

### Test History
- All previous attempts
- Scores and dates
- Number correct

---

## Step 9: Retake a Test

**To retake the same test:**
1. Go to Study Path
2. Click "Start →" on topic again
3. OR click "Review & Retake" on progress page
4. Takes you back to notes
5. Can review material
6. Click "Start Test →" to retake MCQ
7. New score overwrites old one (if better)

---

## Step 10: Try All Topics

Repeat the cycle for other topics:
1. Linear Regression → Notes → Test → Results
2. Logistic Regression → Notes → Test → Results
3. And so on...

Your skill levels will update after each test!

---

## 🧪 Testing Scenarios

### Scenario 1: Quick Learner
- Go through notes fast (2-3 min)
- Score 90%+ on first test
- See "Mastered" badge
- Move to next topic

### Scenario 2: Struggling Learner
- Take time reading carefully
- Score 50% first attempt
- Retake test → 70% on second
- See skill level improve ↑

### Scenario 3: Complete Journey
- Do all 7 topics
- Watch overall progress fill up
- See all 7 skill bars
- Track improvement over time

---

## 🐛 Common Issues & Fixes

### Issue: "Failed to fetch notes"
**Fix**: Make sure backend is running on port 3000
```bash
npm start  # in backend folder
```

### Issue: "ML service error"
**Fix**: Make sure Python script running
```bash
python kmeans_service.py  # in ml_service folder
```

### Issue: No data showing after test
**Fix**: Database not updated - restart backend
```bash
# Kill backend (Ctrl+C)
npm start  # restart
```

### Issue: Images not loading
**Fix**: This is expected - implementation has text content, not images

### Issue: Can't click "Start Test"
**Fix**: Make sure you've read ALL notes first. Progress must be 100%.

---

## ✅ Verification Checklist

After setup, verify these work:

- [ ] Can create student profile
- [ ] Get study path with 7 topics
- [ ] Click "Start →" opens notes page
- [ ] Progress bar increases as read
- [ ] Sidebar shows checkmarks for completed sections
- [ ] Can jump between note sections
- [ ] "Start Test →" button appears after reading all
- [ ] MCQ page shows 5 questions
- [ ] Can select answers and see dots update
- [ ] Can go back and change answers
- [ ] Submit button shows results
- [ ] Score displayed with feedback
- [ ] Can see test details (correct count, time)
- [ ] Click "Continue to Roadmap" button (or retake option)
- [ ] Progress page shows skill tracking
- [ ] Tables and data persist in database

---

## 📊 Sample Test Data

### If student scores well (80%+):
```
Topics: 7
Completed: 7  
Tests Taken: 7
Overall Progress: 95%
Skill Levels: Mostly green (80%+)
```

### If student is average (70%):
```
Topics: 7
Completed: 5
Tests Taken: 7  
Overall Progress: 65%
Skill Levels: Mix of yellow/green
```

### If student struggles (40%):
```
Topics: 7  
Completed: 2
Tests Taken: 5
Overall Progress: 35%
Skill Levels: Mix of red/orange
```

---

## 🎯 What to Highlight for Viva

**Features to demonstrate:**

1. **Topological Sort** (DAA Algorithm)
   - Topics ordered by prerequisites
   - No topic before its prerequisites

2. **K-Means Clustering** (ML Algorithm)
   - Student classification into profiles
   - Feature-based grouping

3. **Complete Learning Flow**
   - Content → Test → Tracking
   - Seamless user experience

4. **Database Design**
   - Normalized tables
   - Foreign key relationships
   - Efficient queries

5. **UI/UX Design**
   - Professional looking
   - Intuitive navigation  
   - Responsive design

6. **Data Analytics**
   - Skill tracking
   - Progress monitoring
   - Performance feedback

---

## 🚀 Production Readiness

Before final submission, ensure:

- [ ] All 7 topics have complete content
- [ ] Each topic has 5 quality MCQ questions
- [ ] Database schema is clean and normalized
- [ ] API endpoints return proper responses
- [ ] Error handling for missing data
- [ ] Mobile responsive design
- [ ] No console errors in browser
- [ ] No backend crashes
- [ ] ML service stable
- [ ] Comments in code explaining logic

---

**Ready to learn? Start the services and begin your journey! 🎓**
