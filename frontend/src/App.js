import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import Whiteboard from './components/Whiteboard';
import Chat from './components/Chat';
import SummaryPanel from './components/SummaryPanel';

function App() {
  const [socket, setSocket] = useState(null);
  const [teamCode, setTeamCode] = useState('');
  const [userName, setUserName] = useState('');
  const [isJoined, setIsJoined] = useState(false);
  const [messages, setMessages] = useState([]);
  const [whiteboardObjects, setWhiteboardObjects] = useState([]);
  const [teamUsers, setTeamUsers] = useState([]);
  const [userCursors, setUserCursors] = useState(new Map());
  const [selectedObjects, setSelectedObjects] = useState(new Map());

  useEffect(() => {
    if (isJoined) {
      const newSocket = io('http://localhost:3001');
      setSocket(newSocket);

      // Join team with user info
      newSocket.emit('joinTeam', { teamCode, userName });

      // Chat messages
      newSocket.on('chatMessage', (message) => {
        setMessages(prev => [...prev, message]);
      });

      // Whiteboard object updates
      newSocket.on('whiteboardUpdate', (data) => {
        setWhiteboardObjects(prev => {
          const updated = [...prev];
          const index = updated.findIndex(obj => obj.id === data.id);
          if (index >= 0) {
            updated[index] = data;
          } else {
            updated.push(data);
          }
          return updated;
        });
      });

      // Sticky note updates
      newSocket.on('stickyNoteUpdate', (data) => {
        setWhiteboardObjects(prev => {
          const updated = [...prev];
          const index = updated.findIndex(obj => obj.id === data.id);
          if (index >= 0) {
            updated[index] = data;
          } else {
            updated.push(data);
          }
          return updated;
        });
      });

      // User presence events
      newSocket.on('teamUsers', (users) => {
        setTeamUsers(users);
      });

      newSocket.on('userJoined', (data) => {
        setTeamUsers(data.users);
        setMessages(prev => [...prev, {
          id: Date.now(),
          user: 'System',
          message: `${data.name} joined the collaboration`,
          timestamp: new Date().toISOString(),
          type: 'system'
        }]);
      });

      newSocket.on('userLeft', (data) => {
        setTeamUsers(data.users);
        setMessages(prev => [...prev, {
          id: Date.now(),
          user: 'System', 
          message: `${data.name} left the collaboration`,
          timestamp: new Date().toISOString(),
          type: 'system'
        }]);
        // Clean up cursor and selection state
        setUserCursors(prev => {
          const updated = new Map(prev);
          updated.delete(data.id);
          return updated;
        });
        setSelectedObjects(prev => {
          const updated = new Map(prev);
          updated.delete(data.id);
          return updated;
        });
      });

      // Real-time cursor tracking
      newSocket.on('userCursor', (data) => {
        setUserCursors(prev => {
          const updated = new Map(prev);
          updated.set(data.userId, {
            userName: data.userName,
            x: data.x,
            y: data.y,
            lastUpdate: Date.now()
          });
          return updated;
        });
      });

      // Object selection tracking
      newSocket.on('objectSelected', (data) => {
        setSelectedObjects(prev => {
          const updated = new Map(prev);
          updated.set(data.objectId, {
            userId: data.userId,
            userName: data.userName
          });
          return updated;
        });
      });

      newSocket.on('objectDeselected', (data) => {
        setSelectedObjects(prev => {
          const updated = new Map(prev);
          updated.delete(data.objectId);
          return updated;
        });
      });

      // Whiteboard sync requests
      newSocket.on('requestWhiteboardSync', () => {
        if (whiteboardObjects.length > 0) {
          newSocket.emit('whiteboardSync', whiteboardObjects);
        }
      });

      newSocket.on('fullWhiteboardSync', (whiteboardState) => {
        setWhiteboardObjects(whiteboardState);
      });

      return () => newSocket.close();
    }
  }, [isJoined, teamCode, userName]);

  const handleJoinTeam = (e) => {
    e.preventDefault();
    if (teamCode.trim() && userName.trim()) {
      setIsJoined(true);
    }
  };

  const sendMessage = (message) => {
    if (socket && message.trim()) {
      socket.emit('chatMessage', {
        user: userName,
        message: message.trim()
      });
    }
  };

  const updateWhiteboard = (data) => {
    if (socket) {
      socket.emit('whiteboardUpdate', data);
    }
  };

  const updateStickyNote = (data) => {
    if (socket) {
      socket.emit('stickyNoteUpdate', data);
    }
  };

  const handleCursorMove = (x, y) => {
    if (socket) {
      socket.emit('cursorMove', { x, y });
    }
  };

  const handleObjectSelect = (objectId) => {
    if (socket) {
      socket.emit('objectSelect', { objectId });
    }
  };

  const handleObjectDeselect = (objectId) => {
    if (socket) {
      socket.emit('objectDeselect', { objectId });
    }
  };

  if (!isJoined) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
          <h1 className="text-2xl font-bold text-center mb-6 text-gray-800">
            Architecture Collaboration Hub
          </h1>
          <form onSubmit={handleJoinTeam} className="space-y-4">
            <div>
              <label htmlFor="teamCode" className="block text-sm font-medium text-gray-700 mb-1">
                Team Code
              </label>
              <input
                id="teamCode"
                type="text"
                value={teamCode}
                onChange={(e) => setTeamCode(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Enter your team code"
                required
              />
            </div>
            <div>
              <label htmlFor="userName" className="block text-sm font-medium text-gray-700 mb-1">
                Your Name
              </label>
              <input
                id="userName"
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Enter your name"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              Join Team
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-100 flex flex-col">
      <header className="bg-white shadow-sm border-b px-4 py-2">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-lg font-semibold text-gray-800">
              Team: {teamCode}
            </h1>
            <div className="text-sm text-gray-600 flex items-center space-x-2">
              <span>👥 Online: {teamUsers.length}</span>
              <div className="flex space-x-1">
                {teamUsers.map((user, index) => (
                  <span 
                    key={user.id} 
                    className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs"
                    title={user.name}
                  >
                    {user.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <span className="text-sm text-gray-600">Welcome, {userName}</span>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Main whiteboard area */}
        <div className="flex-1 relative">
          <Whiteboard
            objects={whiteboardObjects}
            onUpdateObject={updateWhiteboard}
            onUpdateStickyNote={updateStickyNote}
            onCursorMove={handleCursorMove}
            onObjectSelect={handleObjectSelect}
            onObjectDeselect={handleObjectDeselect}
            userCursors={userCursors}
            selectedObjects={selectedObjects}
            currentUser={userName}
            teamUsers={teamUsers}
          />
        </div>

        {/* Right sidebar - Chat */}
        <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
          <Chat
            messages={messages}
            onSendMessage={sendMessage}
            currentUser={userName}
          />
        </div>
      </div>

      {/* Bottom summary panel */}
      <div className="h-32 bg-white border-t border-gray-200">
        <SummaryPanel messages={messages} whiteboardObjects={whiteboardObjects} />
      </div>
    </div>
  );
}

export default App;