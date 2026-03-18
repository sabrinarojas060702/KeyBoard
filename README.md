# 📋 Kay Board

A fully functional Kanban Board built with vanilla HTML, CSS and JavaScript. No frameworks, no dependencies.

## ✨ Features

- **Kanban Board** — Create columns and task cards, drag & drop between columns and reorder columns
- **Weekly Planner** — Organize tasks by day of the week with drag & drop support
- **Color Themes** — Customize each card and column with color pickers
- **Dark / Light Mode** — Full dark mode with no flash on reload (FOUC-free)
- **System Colors** — 4 background gradient themes (Default, Pink, Blue, Orange)
- **Font Size** — Adjustable card font size from settings
- **Persistent State** — Everything saved to `localStorage`, nothing lost on reload
- **Empty State** — Visual feedback when there are no tasks

## 🗂️ Project Structure

```
kay-board/
├── index.html          # Kanban Board
├── weekly.html         # Weekly Planner
├── README.md
├── assets/
│   └── img/            # Icons and images
├── css/
│   ├── styles.css      # Main styles
│   ├── weekly.css      # Weekly planner styles
│   └── settings.css    # Theming, dark mode, settings modal
└── js/
    ├── app.js          # Kanban board logic
    ├── weekly.js       # Weekly planner logic
    └── settings.js     # Settings modal, theme engine
```

## 🚀 Getting Started

No build step required. Just open `index.html` in your browser.

```bash
git clone https://github.com/your-username/kay-board.git
cd kay-board
# Open index.html in your browser
```

## 🛠️ Tech Stack

- HTML5
- CSS3 (CSS Variables, Grid, Flexbox)
- Vanilla JavaScript (ES6+)
- localStorage for persistence
- Native HTML5 Drag and Drop API

## 📄 License

MIT
