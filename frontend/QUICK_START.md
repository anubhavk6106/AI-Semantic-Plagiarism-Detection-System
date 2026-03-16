# Quick Start Guide - New UI Features

## 🚀 Get Started in 3 Steps

### Step 1: Install Dependencies
```bash
cd frontend
npm install
```

### Step 2: Start Development Server
```bash
npm run dev
```

### Step 3: Open Browser
Navigate to `http://localhost:5173`

## 🎯 Feature Tour

### 1. Dark Mode (Top Right Corner)
```
Click the Moon/Sun icon → Theme switches instantly
```
- Persists across sessions
- Smooth transitions
- Eye-friendly colors

### 2. Enhanced Dashboard (Home Page)
```
Dashboard → See new charts and filters
```
**New Elements:**
- 📊 Distribution pie chart
- 📈 Layer detection bar chart
- 🔍 Search bar (top right)
- 🎛️ Filters button
- ☑️ Bulk selection checkboxes
- 📥 Export button (when items selected)

**Try This:**
1. Search for a student name
2. Click "Filters" → Set score range
3. Select multiple submissions
4. Click "Export" button

### 3. Document Comparison (New Page)
```
Navigation → Compare
```
**What You Can Do:**
- Select two documents
- Click "Compare Documents"
- See similarity breakdown
- View common sentences

**Try This:**
1. Select Document 1 from dropdown
2. Select Document 2 from dropdown
3. Click "Compare Documents"
4. Review similarity scores

### 4. History & Timeline (New Page)
```
Navigation → History
```
**What You'll See:**
- Chronological timeline
- Trend chart
- Average scores
- Search functionality

**Try This:**
1. Change time range (7/30/90 days)
2. Search for specific student
3. View trend indicators

### 5. Settings (New Page)
```
Navigation → Settings
```
**What You Can Configure:**
- Detection thresholds (sliders)
- Dark mode toggle
- Notifications on/off
- Auto-analyze toggle
- Cache settings
- Max file size

**Try This:**
1. Adjust exact match threshold
2. Toggle auto-analyze
3. Click "Save Settings"
4. See success notification

### 6. Toast Notifications (Automatic)
```
Appears on actions → Auto-dismisses in 5s
```
**When You'll See Them:**
- Upload success/failure
- Settings saved
- Export completed
- Errors occurred

**Try This:**
1. Save settings → See success toast
2. Click X to dismiss manually

## 🎨 UI Components Guide

### Navigation Bar
```
┌─────────────────────────────────────────────────────┐
│ 🔷 AI Plagiarism Detector                          │
│                                                     │
│  📊 Dashboard  📤 Upload  🔄 Compare  ⏰ History   │
│  🌐 Network  ⚙️ Settings  🌙 Theme Toggle         │
└─────────────────────────────────────────────────────┘
```

### Dashboard Layout
```
┌─────────────────────────────────────────────────────┐
│  Dashboard                    🔄 Refresh  ➕ New    │
├─────────────────────────────────────────────────────┤
│  📊 Total    🚨 Flagged    ✅ Clean    📈 Avg      │
├─────────────────────────────────────────────────────┤
│  📊 Distribution  │  📊 Layers  │  📊 Quick Stats  │
├─────────────────────────────────────────────────────┤
│  Recent Submissions                                 │
│  🔍 Search...  🎛️ Filters  📥 Export              │
│  ┌───────────────────────────────────────────────┐ │
│  │ ☑️ Student | Score | Status | Time | Action  │ │
│  └───────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────┘
```

### Comparison Page
```
┌─────────────────────────────────────────────────────┐
│  Document Comparison                                │
├─────────────────────────────────────────────────────┤
│  Document 1          │  Document 2                  │
│  [Select...]         │  [Select...]                 │
│  Student: John       │  Student: Jane               │
│  Score: 45%          │  Score: 52%                  │
├─────────────────────────────────────────────────────┤
│              🔄 Compare Documents                    │
├─────────────────────────────────────────────────────┤
│  Overall Similarity: 78%                            │
│  Exact: 25% | Semantic: 35% | Paraphrase: 18%     │
│  Common Sentences: 12                               │
└─────────────────────────────────────────────────────┘
```

### Settings Page
```
┌─────────────────────────────────────────────────────┐
│  ⚙️ Settings                                        │
├─────────────────────────────────────────────────────┤
│  🛡️ Detection Thresholds  │  🎨 Appearance         │
│  Exact Match: [====95%]   │  🌙 Dark Mode: ON      │
│  Semantic High: [==70%]   │                        │
│  Semantic Low: [=40%]     │                        │
├─────────────────────────────────────────────────────┤
│  🔔 Notifications         │  💾 Performance        │
│  ✅ Enable Notifications  │  ✅ Cache Enabled      │
│  ✅ Auto-Analyze          │  Max Size: [==10MB]    │
├─────────────────────────────────────────────────────┤
│                              💾 Save Settings       │
└─────────────────────────────────────────────────────┘
```

## 🎯 Common Tasks

### Task 1: Upload and Analyze
```
1. Click "Upload" in navigation
2. Drag & drop file or click "Choose File"
3. Enter student name
4. (Optional) Enter batch ID
5. Click "Upload & Analyze"
6. Wait for analysis (2-5 seconds)
7. View detailed report
```

### Task 2: Compare Two Documents
```
1. Click "Compare" in navigation
2. Select first document from dropdown
3. Select second document from dropdown
4. Click "Compare Documents"
5. Review similarity breakdown
6. Export comparison report (optional)
```

### Task 3: Filter Submissions
```
1. Go to Dashboard
2. Click "Filters" button
3. Set score range (e.g., 50-100)
4. Select status (e.g., "Flagged")
5. Choose confidence level
6. Click "Apply"
7. View filtered results
```

### Task 4: Bulk Export
```
1. Go to Dashboard
2. Check boxes next to submissions
3. Or click "Select All" checkbox
4. Click "Export (X)" button
5. Wait for download
```

### Task 5: Customize Thresholds
```
1. Click "Settings" in navigation
2. Adjust sliders for thresholds
3. Toggle other preferences
4. Click "Save Settings"
5. See success notification
```

## 🎨 Keyboard Shortcuts (Future)

Currently, navigation is mouse/touch-based. Keyboard shortcuts planned for v2.1:

- `Ctrl/Cmd + D` - Dashboard
- `Ctrl/Cmd + U` - Upload
- `Ctrl/Cmd + K` - Search
- `Ctrl/Cmd + ,` - Settings
- `Ctrl/Cmd + Shift + T` - Toggle theme

## 📱 Mobile Usage

### Mobile Navigation
- Tap hamburger menu (future) for navigation
- Swipe for charts
- Tap cards for details
- Long-press for bulk selection

### Mobile-Optimized
- ✅ Touch-friendly buttons
- ✅ Responsive layouts
- ✅ Readable text sizes
- ✅ Optimized charts

## 🐛 Quick Troubleshooting

### Issue: Dark mode not working
**Solution**: Refresh page, check if toggle is in navigation

### Issue: Charts not showing
**Solution**: 
```bash
npm install chart.js react-chartjs-2
npm run dev
```

### Issue: Filters not applying
**Solution**: Click "Apply" button after setting filters

### Issue: Notifications not appearing
**Solution**: Check if NotificationProvider is in App.jsx

### Issue: Comparison shows no data
**Solution**: Backend integration needed (coming soon)

## 🎓 Tips & Tricks

### Tip 1: Use Batch IDs
Group submissions by batch for network analysis:
```
Upload → Enter Batch ID (e.g., "CS101-2024")
Network → View collaboration patterns
```

### Tip 2: Customize Thresholds
Adjust for your use case:
```
Strict: Exact 98%, Semantic High 80%
Lenient: Exact 90%, Semantic High 60%
```

### Tip 3: Use Filters Effectively
Combine multiple filters:
```
Score: 70-100 + Status: Flagged + Confidence: High
= High-risk submissions only
```

### Tip 4: Dark Mode for Night Work
Enable dark mode for late-night grading:
```
Click moon icon → Easy on eyes
```

### Tip 5: Export for Records
Bulk export for documentation:
```
Select all → Export → Save PDFs
```

## 📊 Data Flow

```
Upload File
    ↓
Backend Processing (2-5s)
    ↓
Analysis Complete
    ↓
Dashboard Updates
    ↓
View Report / Compare / Export
```

## 🎯 Success Metrics

After using new features, you should see:
- ✅ Faster workflow with filters
- ✅ Better insights with charts
- ✅ Easier comparison of documents
- ✅ More comfortable viewing (dark mode)
- ✅ Clearer notifications
- ✅ Customized detection settings

## 🚀 Next Steps

1. **Explore All Pages**: Click through each navigation item
2. **Try Dark Mode**: Toggle and see the difference
3. **Upload Test Document**: Test the full workflow
4. **Adjust Settings**: Customize to your needs
5. **Use Filters**: Find specific submissions quickly
6. **Compare Documents**: See similarity analysis
7. **View History**: Track trends over time

## 📚 Learn More

- **FEATURES.md** - Detailed feature documentation
- **SETUP.md** - Technical setup guide
- **UPGRADE_SUMMARY.md** - What changed in v2.0
- **README.md** - Project overview

## 🎉 You're Ready!

Your plagiarism detection system is now equipped with:
- Modern UI
- Dark mode
- Advanced analytics
- Document comparison
- History tracking
- Customizable settings

Start exploring and enjoy the enhanced experience! 🚀

---

**Need Help?** Check the documentation files or review component code for inline comments.
