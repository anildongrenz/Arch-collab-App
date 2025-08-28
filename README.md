# Architecture Collaboration Hub

A collaborative virtual whiteboard application designed for architecture student teams, featuring an AI facilitator that promotes balanced collaboration and creative thinking.

## Features

- **Interactive Whiteboard**: Canvas for drawing, sticky notes, and file uploads using Konva.js
- **Real-time Collaboration**: Multi-user synchronization via WebSocket (Socket.io)
- **File Upload Support**: Upload and share images, PDFs, and sketches
- **Team Chat**: Built-in messaging system with threaded discussions
- **AI Facilitator**: Intelligent assistant that:
  - Asks thought-provoking questions
  - Summarizes team progress
  - Identifies contradictions and tensions
  - Encourages balanced participation
- **Progress Tracking**: Visual summary panel showing discussion metrics and key topics

## Tech Stack

### Frontend
- React 18
- TailwindCSS for styling
- Konva.js + React-Konva for canvas functionality
- Socket.io-client for real-time communication
- React-dropzone for file uploads

### Backend
- Node.js + Express
- Socket.io for WebSocket handling
- SQLite database with migrations
- Multer for file upload processing
- CORS support for cross-origin requests

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Start the backend server:
```bash
npm start
```

The backend server will run on `http://localhost:3001`

For development with auto-restart:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the React development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000` and proxy API requests to the backend.

## Usage

1. **Join a Team**: Enter a team code and your name to join a collaborative session
2. **Use the Whiteboard**: 
   - Add sticky notes by clicking the "+ Sticky Note" button
   - **Double-click sticky notes to open editing modal** - clean, user-friendly interface
   - **Drag sticky notes and uploaded files** around the canvas freely
   - Select a sticky note and use the color palette to change colors
   - **Upload files by clicking "📁 Upload Files" or drag and drop images/PDFs onto the canvas**
   - Images display as thumbnails, PDFs show as red file icons with filename
   - **Zoom in/out using mouse wheel or zoom controls** (top-right corner)
   - **Pan the canvas** by dragging the background
   - All changes sync in real-time with team members
3. **Chat with Team**: Use the sidebar to discuss ideas and ask questions
4. **AI Facilitation**: The AI facilitator will automatically contribute:
   - Open-ended questions to stimulate thinking
   - Summaries of current progress
   - Observations about contradictions or overlooked factors
5. **Track Progress**: Monitor discussion metrics in the bottom summary panel

## AI Facilitator Examples

The AI facilitator provides various types of contributions:

**Questions:**
- "What are the trade-offs if you increased outdoor space?"
- "How might different user groups experience this space?"
- "What if we prioritized natural lighting over privacy?"

**Contradictions/Tensions:**
- "I notice two different ideas about lighting — should we clarify which is most important?"
- "There seems to be tension between your privacy goals and open space concepts."

**Summaries:**
- "Here's what I'm gathering so far: You're exploring sustainable design with emphasis on natural materials."

## Project Structure

```
├── backend/
│   ├── db/
│   │   └── database.js          # SQLite setup and schema
│   ├── routes/
│   │   └── upload.js            # File upload handling
│   ├── services/
│   │   └── ai.js                # AI facilitator logic (stubbed)
│   ├── index.js                 # Main server file
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Whiteboard.js    # Canvas component
│   │   │   ├── Chat.js          # Team chat
│   │   │   └── SummaryPanel.js  # Progress tracking
│   │   ├── App.js               # Main application
│   │   ├── index.js             # React entry point
│   │   └── index.css            # Tailwind styles
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
├── uploads/                     # File upload storage
└── README.md
```

## Database Schema

The application uses SQLite with the following tables:

- **teams**: Store team information and codes
- **users**: Track team members and sessions
- **chat_messages**: Store chat history with AI/user distinction
- **whiteboard_objects**: Store canvas elements (sticky notes, uploads, etc.)

## Development Notes

### Extending AI Capabilities
The AI facilitator service (`backend/services/ai.js`) is currently stubbed with predefined responses. To integrate with a real LLM:

1. Replace the stub with API calls to OpenAI, Claude, or similar
2. Enhance context awareness by analyzing whiteboard content
3. Implement more sophisticated facilitation strategies

### Customization
- Modify `facilitatorQuestions` array to add domain-specific prompts
- Adjust AI response frequency in `generateFacilitatorResponse`
- Customize sticky note colors and canvas tools in `Whiteboard.js`
- Add new whiteboard object types (shapes, drawings, etc.)

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and test thoroughly
4. Commit changes: `git commit -m 'Add feature'`
5. Push to branch: `git push origin feature-name`
6. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For issues and questions, please create an issue in the project repository.