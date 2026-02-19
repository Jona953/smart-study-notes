# Smart Study Notes App

An AI-powered note-taking application that automatically organizes your study notes into a visual knowledge graph.

## Features

- **Smart Organization**: Uses Google Gemini AI to analyze notes and find connections.
- **Visual Mind Map**: Visualizes your notes and their relationships using an interactive graph.
- **Auto-Linking**: Automatically links related concepts based on semantic understanding.

## Getting Started

### Prerequisites

1.  **Node.js** (v18 or later)
2.  **Gemini API Key**: Get one from [Google AI Studio](https://aistudio.google.com/).

### Setup

1.  Clone the repository (if not already local).
2.  Install dependencies:

    ```bash
    npm install
    npm install reactflow @google/generative-ai lucide-react
    ```

3.  Configure Environment Variables:
    - Rename `.env.local.example` to `.env.local` (or create it).
    - Add your API Key:
      ```
      GEMINI_API_KEY=your_api_key_here
      ```

### Running the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Project Structure

- `src/app/page.js`: Main user interface.
- `src/app/api/organize/route.js`: AI logic for organizing notes.
- `src/components/NoteGraph.js`: Graph visualization component.
