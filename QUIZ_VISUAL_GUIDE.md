# In-Journey Quiz - Visual Guide

## Overview

This guide provides visual mockups and screenshots of the In-Journey Quiz application interface.

---

## Screen 1: Student Dashboard Entry Point

```
┌──────────────────────────────────────────────────────────────┐
│  Student Dashboard                                           │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  ... (other sections) ...                                    │
│                                                               │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ 🧠 In-Journey Quiz                                     │  │
│  │ Test your coding knowledge during rides                │  │
│  ├────────────────────────────────────────────────────────┤  │
│  │                                                        │  │
│  │  ┌──────────────────────────────────────────────────┐ │  │
│  │  │                                                  │ │  │
│  │  │              🧠                                  │ │  │
│  │  │                                                  │ │  │
│  │  │         Start Quiz                               │ │  │
│  │  │                                                  │ │  │
│  │  │    Learn while you travel                       │ │  │
│  │  │                                                  │ │  │
│  │  └──────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

**Key Elements**:
- Purple-themed card
- Brain icon (🧠)
- Large clickable button
- Clear call-to-action

---

## Screen 2: Preference Selection

```
┌──────────────────────────────────────────────────────────────┐
│  [← Back to Dashboard]                                       │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ 🧠 In-Journey Quiz                                     │  │
│  │ Customize your learning experience                     │  │
│  ├────────────────────────────────────────────────────────┤  │
│  │                                                        │  │
│  │  Coding Language                                       │  │
│  │  ┌──────────────────────────────────────────────────┐ │  │
│  │  │ Select programming language                   ▼ │ │  │
│  │  └──────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  │  Question Context                                      │  │
│  │  ┌──────────────────────────────────────────────────┐ │  │
│  │  │ Select subject area                           ▼ │ │  │
│  │  └──────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  │  Difficulty Level                                      │  │
│  │  ┌──────────────────────────────────────────────────┐ │  │
│  │  │ Select difficulty                             ▼ │ │  │
│  │  └──────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  │  ┌──────────────────────────────────────────────────┐ │  │
│  │  │          🧠 Start Quiz                           │ │  │
│  │  └──────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  │  💡 Tip: The quiz will continue until you end it or   │  │
│  │  complete your journey                                 │  │
│  │                                                        │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

**Dropdown Options**:

### Coding Language
```
┌────────────────────────────┐
│ 🐍 Python                  │
│ ⚡ JavaScript              │
│ ☕ Java                    │
│ ⚙️ C++                     │
└────────────────────────────┘
```

### Question Context
```
┌────────────────────────────┐
│ 📊 Data Structures         │
│ 🔄 Algorithms              │
│ 📝 Syntax                  │
│ 🌐 Web Development         │
└────────────────────────────┘
```

### Difficulty Level
```
┌────────────────────────────┐
│ 🌱 Beginner                │
│ 🌿 Intermediate            │
│ 🌳 Advanced                │
└────────────────────────────┘
```

---

## Screen 3: Quiz Interface

### A. Question Display

```
┌──────────────────────────────────────────────────────────────┐
│  [← Back]                                    [End Quiz]      │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ Question 3 of 10                      2 answered       │  │
│  │ [████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░] 30%        │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                               │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ [PYTHON] [DATA STRUCTURES] [BEGINNER]                  │  │
│  │                                                        │  │
│  │ What is the time complexity of accessing an element   │  │
│  │ in a list by index?                                   │  │
│  ├────────────────────────────────────────────────────────┤  │
│  │                                                        │  │
│  │  ┌──────────────────────────────────────────────────┐ │  │
│  │  │ ○  O(n)                                          │ │  │
│  │  └──────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  │  ┌──────────────────────────────────────────────────┐ │  │
│  │  │ ○  O(log n)                                      │ │  │
│  │  └──────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  │  ┌──────────────────────────────────────────────────┐ │  │
│  │  │ ✓  O(1)                    ← SELECTED            │ │  │
│  │  └──────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  │  ┌──────────────────────────────────────────────────┐ │  │
│  │  │ ○  O(n²)                                         │ │  │
│  │  └──────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  │  ┌──────────────────────────────────────────────────┐ │  │
│  │  │          Submit & Next                           │ │  │
│  │  └──────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

### B. Answer Selection States

**Unselected Option**:
```
┌────────────────────────────────────┐
│ ○  O(n)                            │
└────────────────────────────────────┘
```

**Selected Option** (Purple highlight):
```
┌────────────────────────────────────┐
│ ✓  O(1)                            │ ← Purple background
└────────────────────────────────────┘
```

**Hover State**:
```
┌────────────────────────────────────┐
│ ○  O(log n)                        │ ← Light purple background
└────────────────────────────────────┘
```

---

## Screen 4: Results Screen

### A. Score Summary

```
┌──────────────────────────────────────────────────────────────┐
│  [← Back to Dashboard]                                       │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ 🏆 Quiz Results                                        │  │
│  │ Great job completing the quiz!                         │  │
│  ├────────────────────────────────────────────────────────┤  │
│  │                                                        │  │
│  │                    8 / 10                              │  │
│  │                                                        │  │
│  │                  Score: 80%                            │  │
│  │                                                        │  │
│  │  [████████████████████████████████░░░░░░░░] 80%       │  │
│  │                                                        │  │
│  │  [✓ 8 Correct]        [✗ 2 Incorrect]                │  │
│  │                                                        │  │
│  │  ┌────────────────────┐  ┌────────────────────────┐  │  │
│  │  │ 📖 Review All      │  │ 🧠 Take Another Quiz   │  │  │
│  │  │    Questions       │  │                        │  │  │
│  │  └────────────────────┘  └────────────────────────┘  │  │
│  │                                                        │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

### B. Incorrect Answers Review

```
┌──────────────────────────────────────────────────────────────┐
│  ┌────────────────────────────────────────────────────────┐  │
│  │ Incorrect Answers Review                               │  │
│  │ Learn from your mistakes                               │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                               │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ [Question 3]                                           │  │
│  │                                                        │  │
│  │ What is the time complexity of linear search?         │  │
│  │                                                        │  │
│  │ ┌────────────────────────────────────────────────────┐ │  │
│  │ │ ✗ Your Answer:                                     │ │  │
│  │ │   O(1)                                             │ │  │
│  │ └────────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  │ ┌────────────────────────────────────────────────────┐ │  │
│  │ │ ✓ Correct Answer:                                  │ │  │
│  │ │   O(n)                                             │ │  │
│  │ └────────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  │ ┌────────────────────────────────────────────────────┐ │  │
│  │ │ 💡 Explanation:                                    │ │  │
│  │ │ Linear search has O(n) time complexity because it  │ │  │
│  │ │ may need to check every element in the worst case. │ │  │
│  │ └────────────────────────────────────────────────────┘ │  │
│  │                                                        │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                               │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ [Question 7]                                           │  │
│  │                                                        │  │
│  │ Which method adds an element to the end of an array?  │  │
│  │                                                        │  │
│  │ ✗ Your Answer: pop()                                  │  │
│  │ ✓ Correct Answer: push()                              │  │
│  │                                                        │  │
│  │ 💡 Explanation:                                       │  │
│  │ The push() method adds one or more elements to the    │  │
│  │ end of an array.                                      │  │
│  │                                                        │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

### C. All Questions Review (Expanded)

```
┌──────────────────────────────────────────────────────────────┐
│  ┌────────────────────────────────────────────────────────┐  │
│  │ All Questions Review                                   │  │
│  │ Complete overview of your quiz                         │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                               │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ [Question 1] ✓                    ← Green border      │  │
│  │                                                        │  │
│  │ Which data structure uses LIFO principle?             │  │
│  │                                                        │  │
│  │ ✓ Your Answer: Stack                                  │  │
│  │                                                        │  │
│  │ 💡 Explanation:                                       │  │
│  │ A Stack follows the LIFO principle where the last     │  │
│  │ element added is the first one to be removed.         │  │
│  │                                                        │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                               │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ [Question 2] ✓                    ← Green border      │  │
│  │                                                        │  │
│  │ What is the time complexity of accessing an element?  │  │
│  │                                                        │  │
│  │ ✓ Your Answer: O(1)                                   │  │
│  │                                                        │  │
│  │ 💡 Explanation: ...                                   │  │
│  │                                                        │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                               │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ [Question 3] ✗                    ← Red border        │  │
│  │                                                        │  │
│  │ What is the time complexity of linear search?         │  │
│  │                                                        │  │
│  │ ✗ Your Answer: O(1)                                   │  │
│  │ ✓ Correct Answer: O(n)                                │  │
│  │                                                        │  │
│  │ 💡 Explanation: ...                                   │  │
│  │                                                        │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                               │
│  ... (more questions) ...                                    │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

---

## Mobile View

### Preference Selection (Mobile)

```
┌─────────────────────────┐
│ [←] In-Journey Quiz     │
├─────────────────────────┤
│                         │
│ 🧠 In-Journey Quiz      │
│ Customize your learning │
│                         │
│ Coding Language         │
│ ┌─────────────────────┐ │
│ │ Select language  ▼ │ │
│ └─────────────────────┘ │
│                         │
│ Question Context        │
│ ┌─────────────────────┐ │
│ │ Select context   ▼ │ │
│ └─────────────────────┘ │
│                         │
│ Difficulty Level        │
│ ┌─────────────────────┐ │
│ │ Select difficulty▼ │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │   🧠 Start Quiz     │ │
│ └─────────────────────┘ │
│                         │
│ 💡 Tip: The quiz will   │
│ continue until you end  │
│ it or complete journey  │
│                         │
└─────────────────────────┘
```

### Quiz Question (Mobile)

```
┌─────────────────────────┐
│ [←]        [End Quiz]   │
├─────────────────────────┤
│ Question 3 of 10        │
│ [████████░░░░░░] 30%    │
├─────────────────────────┤
│ [PY] [DS] [BEG]         │
│                         │
│ What is the time        │
│ complexity of accessing │
│ an element in a list by │
│ index?                  │
│                         │
│ ┌─────────────────────┐ │
│ │ ○ O(n)              │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ ○ O(log n)          │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ ✓ O(1)              │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ ○ O(n²)             │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │   Submit & Next     │ │
│ └─────────────────────┘ │
│                         │
└─────────────────────────┘
```

### Results (Mobile)

```
┌─────────────────────────┐
│ [←] Quiz Results        │
├─────────────────────────┤
│ 🏆 Quiz Results         │
│ Great job!              │
│                         │
│       8 / 10            │
│     Score: 80%          │
│                         │
│ [████████░░] 80%        │
│                         │
│ [✓ 8]    [✗ 2]         │
│                         │
│ ┌─────────────────────┐ │
│ │ 📖 Review All       │ │
│ │    Questions        │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ 🧠 Take Another     │ │
│ │    Quiz             │ │
│ └─────────────────────┘ │
│                         │
└─────────────────────────┘
```

---

## Color Palette

### Primary Colors

**Purple Theme**:
```
Light Mode:
- Background: #F5F3FF (purple-50)
- Border: #E9D5FF (purple-200)
- Primary: #9333EA (purple-500)
- Hover: #7E22CE (purple-600)

Dark Mode:
- Background: rgba(147, 51, 234, 0.2) (purple-950/20)
- Border: rgba(147, 51, 234, 0.3) (purple-800)
- Primary: #A855F7 (purple-400)
- Hover: #9333EA (purple-500)
```

### Status Colors

**Correct (Green)**:
```
- Icon: #22C55E (green-500)
- Text: #16A34A (green-600)
- Background: #F0FDF4 (green-50)
- Border: #BBF7D0 (green-200)
```

**Incorrect (Red)**:
```
- Icon: #EF4444 (red-500)
- Text: #DC2626 (red-600)
- Background: #FEF2F2 (red-50)
- Border: #FECACA (red-200)
```

**Info (Blue)**:
```
- Icon: #3B82F6 (blue-500)
- Text: #2563EB (blue-600)
- Background: #EFF6FF (blue-50)
- Border: #BFDBFE (blue-200)
```

---

## Interactive States

### Button States

**Default**:
```
┌────────────────────────┐
│    Submit & Next       │
└────────────────────────┘
```

**Hover**:
```
┌────────────────────────┐
│    Submit & Next       │ ← Darker purple
└────────────────────────┘
```

**Disabled**:
```
┌────────────────────────┐
│    Submit & Next       │ ← Grayed out
└────────────────────────┘
```

**Loading**:
```
┌────────────────────────┐
│  ⟳  Submitting...      │
└────────────────────────┘
```

### Answer Option States

**Default**:
```
┌────────────────────────┐
│ ○  Option text         │
└────────────────────────┘
```

**Hover**:
```
┌────────────────────────┐
│ ○  Option text         │ ← Light purple bg
└────────────────────────┘
```

**Selected**:
```
┌────────────────────────┐
│ ✓  Option text         │ ← Purple bg + border
└────────────────────────┘
```

**Focus** (Keyboard):
```
┌────────────────────────┐
│ ○  Option text         │ ← Purple outline
└────────────────────────┘
```

---

## Toast Notifications

### Success
```
┌────────────────────────────┐
│ ✓ Quiz started! Good luck! │
│   🎯                       │
└────────────────────────────┘
```

### Error
```
┌────────────────────────────┐
│ ✗ Please select all        │
│   preferences before        │
│   starting                  │
└────────────────────────────┘
```

### Info
```
┌────────────────────────────┐
│ ℹ Quiz ended               │
└────────────────────────────┘
```

### Feedback
```
┌────────────────────────────┐
│ ✓ Correct! ✅              │
└────────────────────────────┘

┌────────────────────────────┐
│ ✗ Incorrect ❌             │
└────────────────────────────┘
```

---

## Animation Examples

### Progress Bar Fill
```
Frame 1: [░░░░░░░░░░░░░░░░░░░░] 0%
Frame 2: [██░░░░░░░░░░░░░░░░░░] 10%
Frame 3: [████░░░░░░░░░░░░░░░░] 20%
Frame 4: [██████░░░░░░░░░░░░░░] 30%
...
```

### Answer Selection
```
Frame 1: ○  Option text
Frame 2: ◐  Option text  ← Transition
Frame 3: ✓  Option text  ← Selected
```

### Score Reveal
```
Frame 1: ? / 10
Frame 2: 8 / 10  ← Fade in
Frame 3: Score: 80%  ← Slide up
Frame 4: [Progress bar animates]
```

---

## Accessibility Features

### Keyboard Navigation

**Tab Order**:
```
1. Back button
2. Language dropdown
3. Context dropdown
4. Difficulty dropdown
5. Start Quiz button
```

**Quiz Screen**:
```
1. Back button
2. Option 1
3. Option 2
4. Option 3
5. Option 4
6. Submit button
7. End Quiz button
```

### Screen Reader Announcements

**Preference Selection**:
```
"In-Journey Quiz. Customize your learning experience.
Coding Language, combo box, not selected.
Question Context, combo box, not selected.
Difficulty Level, combo box, not selected.
Start Quiz, button, disabled."
```

**Quiz Question**:
```
"Question 3 of 10. Progress 30 percent.
What is the time complexity of accessing an element in a list by index?
Option 1, O(n), radio button, not selected.
Option 2, O(log n), radio button, not selected.
Option 3, O(1), radio button, selected.
Option 4, O(n²), radio button, not selected.
Submit and Next, button, enabled."
```

**Results**:
```
"Quiz Results. Great job completing the quiz!
You scored 8 out of 10. Score: 80 percent.
8 Correct answers. 2 Incorrect answers.
Review All Questions, button.
Take Another Quiz, button."
```

---

## Summary

### Visual Design Principles

✅ **Consistent Purple Theme**
- Primary color throughout
- Clear visual identity
- Professional appearance

✅ **Clear Status Indicators**
- Green for correct
- Red for incorrect
- Blue for information

✅ **Responsive Layout**
- Desktop-first design
- Mobile-optimized views
- Touch-friendly buttons

✅ **Accessibility**
- High contrast colors
- Clear focus states
- Screen reader support

---

**Status**: VISUAL GUIDE COMPLETE ✅  
**Last Updated**: 2025-12-28
