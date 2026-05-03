# 🎓 College Application Tracker

A high-fidelity, professional tool designed to streamline the college application process. This application provides a centralized hub for tracking university research, application statuses, scholarships, and deadlines with a premium user experience.

---

## ✨ Key Functionalities

### 📊 Application Dashboard
Get an immediate overview of your application progress. The dashboard summarizes your college list, upcoming deadlines, and current status across all applications.

### 🏛️ University Management
- **Detailed Tracking**: Keep track of rankings, application types, and specific requirements for every university.
- **Classification System**: Organize your list into **Ambitious**, **Target**, and **Safe** categories to ensure a balanced application strategy.
- **Requirement Checklists**: Monitor GRE/English proficiency scores and specific document cutoffs.

### 📝 Notion-Style Rich Notes
Integrated with a powerful text editor, each college and scholarship entry includes a dedicated research space. 
- **Block-based editing**: Create task lists, links, and formatted text.
- **Auto-saving**: Your research is automatically persisted as you type.

### ⏳ Application Timeline
A visualized roadmap of your journey. Track miscellaneous events, deadlines, and milestones in a cohesive timeline view, ensuring you never miss a critical date.

### 💰 Scholarship Tracker
Dedicated space to manage financial aid opportunities, track application statuses, and store specific scholarship requirements.

---

## 📐 Visual Architecture

### System Data Flow
The application follows a unidirectional data flow with persistent local storage.

```mermaid
graph TD
    UI[React Components] -->|Actions| Store[Custom Store Hook]
    Store -->|State Updates| UI
    Store -->|Sync| LS[(Local Storage)]
    LS -->|Hydrate| Store
```

### Data Model
The relationship between key entities in the application:

```mermaid
erDiagram
    COLLEGE ||--o{ TIMELINE_EVENT : "has"
    COLLEGE ||--|| RICH_NOTE : "contains"
    SCHOLARSHIP ||--|| RICH_NOTE : "contains"
    
    COLLEGE {
        string id
        string name
        int ranking
        string classification
        string status
    }
    
    SCHOLARSHIP {
        string id
        string name
        float amount
        date deadline
    }

    TIMELINE_EVENT {
        string id
        string title
        date date
        string type
    }
```

---

## 🛠️ Technical Details

Built with a modern, performance-first tech stack:

- **Core**: [React](https://reactjs.org/) + [Vite](https://vitejs.dev/) for a lightning-fast development and build experience.
- **State Management**: Lightweight, custom state logic with `localStorage` persistence, ensuring your data stays on your device.
- **UI Components**: Leverages [Radix UI](https://www.radix-ui.com/) for accessible, unstyled primitives, combined with high-end vanilla CSS for a premium aesthetic.
- **Rich Text**: Powered by [Tiptap](https://tiptap.dev/), offering a professional-grade writing experience.
- **Icons**: [Lucide React](https://lucide.dev/) for a clean, consistent visual language.
- **Navigation**: [React Router](https://reactrouter.com/) for seamless single-page application flow.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (Latest LTS recommended)
- npm or yarn

### Installation
1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

---

## 🔒 Privacy & Persistence
All your data is stored locally in your browser's storage. No data is sent to external servers, ensuring your application strategy remains private and secure on your machine.
