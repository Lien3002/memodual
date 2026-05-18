# MemoDual: Design & Architecture Document

## 🧠 Vision
**MemoDual** is a next-generation educational platform designed to bridge the gap between creative brainstorming and long-term knowledge retention. By combining **Organic Mind Mapping** with **Spaced Repetition (SRS)** and **Generative AI**, MemoDual transforms passive notes into active, multi-sensory learning assets.

---

## 🎨 Visual Identity & Aesthetics
The application follows a **Premium Dark Mesh** aesthetic, prioritizing visual comfort and focus.

*   **Color Palette:**
    *   **Background:** Deep Navy/Indigo mesh gradients (`#0f172a` to `#1e1b4b`).
    *   **Primary Action:** Electric Indigo (`#6366f1`) to Vivid Purple (`#a855f7`) gradients.
    *   **Branch Colors:** A curated set of vibrant, high-contrast colors (Teal, Amber, Rose, Cyan) to differentiate information paths.
*   **Design Tokens:**
    *   **Glassmorphism:** Use of semi-transparent cards (`backdrop-blur-xl`) with subtle white borders (`border-white/10`).
    *   **Typography:** Modern sans-serif (Geist/Inter) with tight tracking for a tech-forward feel.
    *   **Animations:** Micro-interactions powered by `framer-motion` for node creation, deletions, and sidebar transitions.

---

## 🏗️ Technical Architecture

### Tech Stack
*   **Framework:** [Next.js 15+](https://nextjs.org/) (App Router).
*   **Canvas Engine:** [@xyflow/react](https://reactflow.dev/) (React Flow) for high-performance node manipulation.
*   **State Management:** [Zustand](https://zustand-demo.pmnd.rs/) for global reactive state (Nodes, Edges, Viewport).
*   **Backend & Auth:** [Firebase](https://firebase.google.com/) (Firestore for real-time sync, Storage for media, Auth for Google SSO).
*   **Styling:** [Tailwind CSS 4.0](https://tailwindcss.com/) with PostCSS.

### Core Components
1.  **Canvas Provider:** Manages the React Flow instance and custom node types.
2.  **Node Types:**
    *   `CentralNode`: The root theme.
    *   `BranchNode`: Organic nodes with support for text, images, and audio.
    *   `AIPlaygroundNode`: Specialized nodes for interacting with LLMs.
3.  **Toolbar:** Floating glassmorphism controls for zoom, layout, and AI triggers.
4.  **SRS Dashboard:** A separate view to manage cards due for review.

---

## 🚀 Key Features

### 1. Organic Mind Mapping
Unlike rigid hierarchy tools, MemoDual uses "Organic Curves" for edges, simulating how the human brain naturally associates ideas. Nodes are draggable and expandable.

### 2. Dual Coding Integration
Every node is designed to hold two types of information:
*   **Semantic:** The textual label/concept.
*   **Imagery:** AI-generated or uploaded images/icons to anchor memory.

### 3. AI-Assisted Expansion
Users can select a node and "Ask AI" to:
*   Generate sub-topics.
*   Summarize the branch.
*   Suggest mnemonics or "Memory Palaces".

### 4. Spaced Repetition System (SRS)
Nodes aren't just static data; they have a "Recall State". 
*   **Algorithm:** Modified SM-2 (SuperMemo-2) to calculate next review dates.
*   **Interaction:** Nodes glow or change color when they are "Due for Review".

---

## 📊 Data Schema (Firestore)

### `users/{userId}`
*   `settings`: Theme preferences, SRS intervals.

### `mindmaps/{mapId}`
*   `ownerId`: Reference to user.
*   `title`: Map name.
*   `nodes`: Array of node objects (position, data, type).
*   `edges`: Array of connection objects (source, target, style).
*   `lastModified`: Timestamp.

---

## 🛠️ Roadmap
- [ ] **Phase 1:** Core Canvas & Firebase Sync (Current).
- [ ] **Phase 2:** AI Node Expansion (OpenAI/Gemini Integration).
- [ ] **Phase 3:** SRS Engine & Review Mode.
- [ ] **Phase 4:** Collaborative Mapping (Real-time multi-user).
