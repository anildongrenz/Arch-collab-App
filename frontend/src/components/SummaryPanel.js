import React, { useState, useEffect } from 'react';

const SummaryPanel = ({ messages, whiteboardObjects = [] }) => {
  const [summary, setSummary] = useState('');
  const [keyTopics, setKeyTopics] = useState([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [activityScore, setActivityScore] = useState(0);
  const [collaborationMetrics, setCollaborationMetrics] = useState({});

  useEffect(() => {
    if (messages.length > 0) {
      generateSummary();
      extractKeyTopics();
      calculateCollaborationMetrics();
      calculateActivityScore();
    }
  }, [messages, whiteboardObjects]);

  const generateSummary = () => {
    const userMessages = messages.filter(m => m.type === 'user');
    const aiMessages = messages.filter(m => m.type === 'ai');
    
    if (userMessages.length === 0) {
      setSummary('No discussion yet. Start sharing your ideas!');
      return;
    }

    if (userMessages.length < 3) {
      setSummary('Discussion is just getting started. Keep sharing ideas!');
      return;
    }

    // Simple summary based on message count and AI responses
    const summaryText = `Team has shared ${userMessages.length} messages with ${aiMessages.length} AI facilitator contributions. Discussion covers architecture concepts, design considerations, and collaborative problem-solving.`;
    
    setSummary(summaryText);
  };

  const extractKeyTopics = () => {
    const allText = messages
      .filter(m => m.type === 'user')
      .map(m => m.message.toLowerCase())
      .join(' ');

    const architectureKeywords = [
      'space', 'design', 'light', 'material', 'structure', 'site', 'circulation',
      'sustainability', 'privacy', 'public', 'community', 'environment', 'natural',
      'building', 'form', 'function', 'concept', 'planning', 'layout', 'orientation',
      'accessibility', 'scale', 'proportion', 'texture', 'color', 'landscape'
    ];

    const foundTopics = architectureKeywords.filter(keyword => 
      allText.includes(keyword)
    ).slice(0, 8);

    setKeyTopics(foundTopics);
  };

  const calculateActivityScore = () => {
    const userMessages = messages.filter(m => m.type === 'user').length;
    const whiteboardItems = whiteboardObjects.length;
    const aiInteractions = messages.filter(m => m.type === 'ai').length;
    
    // Calculate activity score based on engagement
    let score = 0;
    score += userMessages * 2; // Weight messages heavily
    score += whiteboardItems * 3; // Weight visual collaboration more
    score += aiInteractions * 1; // AI engagement bonus
    
    // Normalize to 0-100 scale
    const normalizedScore = Math.min(Math.round((score / 50) * 100), 100);
    setActivityScore(normalizedScore);
  };

  const calculateCollaborationMetrics = () => {
    const userMessages = messages.filter(m => m.type === 'user');
    const uniqueUsers = [...new Set(userMessages.map(m => m.user))];
    
    const metrics = {
      totalUsers: uniqueUsers.length,
      messagesPerUser: userMessages.length / Math.max(uniqueUsers.length, 1),
      stickyNotes: whiteboardObjects.filter(obj => obj.type === 'sticky').length,
      uploadedFiles: whiteboardObjects.filter(obj => obj.type === 'image' || obj.type === 'file').length,
      aiEngagement: messages.filter(m => m.type === 'ai').length,
      lastActivity: messages.length > 0 ? new Date(messages[messages.length - 1].timestamp) : null
    };
    
    setCollaborationMetrics(metrics);
  };

  const getProgressColor = () => {
    if (messages.length < 5) return 'bg-red-400';
    if (messages.length < 10) return 'bg-yellow-400';
    return 'bg-green-400';
  };

  const getProgressWidth = () => {
    return Math.min((messages.length / 20) * 100, 100);
  };

  return (
    <div className="bg-white p-4 h-full">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-800 flex items-center">
          <span className="text-blue-500 mr-2">📊</span>
          AI Summary & Progress
        </h3>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          {isExpanded ? 'Collapse' : 'Expand'}
        </button>
      </div>

      <div className="space-y-3">
        {/* Activity Score */}
        <div>
          <div className="flex justify-between text-xs text-gray-600 mb-1">
            <span>Team Activity Score</span>
            <span className="font-semibold">{activityScore}/100</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`${
                activityScore >= 70 ? 'bg-green-500' : 
                activityScore >= 40 ? 'bg-yellow-500' : 'bg-red-500'
              } h-2 rounded-full transition-all duration-300`}
              style={{ width: `${activityScore}%` }}
            />
          </div>
        </div>

        {/* Collaboration Metrics Grid */}
        <div className="grid grid-cols-4 gap-2 text-center text-xs">
          <div className="bg-blue-50 p-2 rounded">
            <div className="font-semibold text-blue-600">
              {collaborationMetrics.totalUsers || 0}
            </div>
            <div className="text-gray-500">Users</div>
          </div>
          <div className="bg-green-50 p-2 rounded">
            <div className="font-semibold text-green-600">
              {collaborationMetrics.stickyNotes || 0}
            </div>
            <div className="text-gray-500">Notes</div>
          </div>
          <div className="bg-purple-50 p-2 rounded">
            <div className="font-semibold text-purple-600">
              {collaborationMetrics.uploadedFiles || 0}
            </div>
            <div className="text-gray-500">Files</div>
          </div>
          <div className="bg-orange-50 p-2 rounded">
            <div className="font-semibold text-orange-600">
              {collaborationMetrics.aiEngagement || 0}
            </div>
            <div className="text-gray-500">AI Tips</div>
          </div>
        </div>

        {/* Summary Text */}
        <div className="text-sm text-gray-700">
          <strong>Summary:</strong> {summary}
        </div>

        {/* Key Topics */}
        {keyTopics.length > 0 && (
          <div>
            <div className="text-xs text-gray-600 mb-2">Key Topics Discussed:</div>
            <div className="flex flex-wrap gap-1">
              {keyTopics.map((topic, index) => (
                <span
                  key={index}
                  className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full"
                >
                  {topic}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Expanded Content */}
        {isExpanded && (
          <div className="space-y-3 border-t pt-3">
            {/* Session Info */}
            <div className="bg-gray-50 p-2 rounded text-xs">
              <div className="flex justify-between">
                <span>Session Duration:</span>
                <span className="font-semibold">
                  {collaborationMetrics.lastActivity ? 
                    Math.round((new Date() - collaborationMetrics.lastActivity) / (1000 * 60)) + ' min ago' : 
                    'Just started'
                  }
                </span>
              </div>
              <div className="flex justify-between mt-1">
                <span>Avg Messages/User:</span>
                <span className="font-semibold">
                  {Math.round((collaborationMetrics.messagesPerUser || 0) * 10) / 10}
                </span>
              </div>
            </div>

            {/* Recent AI Contributions */}
            <div>
              <div className="text-xs text-gray-600 mb-1">Recent AI Facilitation:</div>
              <div className="text-xs space-y-1 max-h-20 overflow-y-auto">
                {messages
                  .filter(m => m.type === 'ai')
                  .slice(-3)
                  .map((msg, index) => (
                    <div key={index} className="bg-purple-50 p-2 rounded text-purple-700">
                      <div className="flex justify-between text-xs text-purple-500 mb-1">
                        <span>🤖 AI</span>
                        <span>{new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}</span>
                      </div>
                      {msg.message.length > 80 
                        ? `${msg.message.substring(0, 80)}...` 
                        : msg.message
                      }
                    </div>
                  ))}
              </div>
            </div>

            {/* Collaboration Health */}
            <div className="bg-blue-50 p-2 rounded">
              <div className="text-xs text-gray-600 mb-1">Collaboration Health:</div>
              <div className="flex justify-between text-xs">
                <span className={`px-2 py-1 rounded ${
                  activityScore >= 70 ? 'bg-green-200 text-green-800' :
                  activityScore >= 40 ? 'bg-yellow-200 text-yellow-800' :
                  'bg-red-200 text-red-800'
                }`}>
                  {activityScore >= 70 ? '🟢 Excellent' :
                   activityScore >= 40 ? '🟡 Moderate' : '🔴 Needs Boost'}
                </span>
                <span className="text-gray-600">
                  {collaborationMetrics.totalUsers > 1 ? 'Multi-user' : 'Solo work'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SummaryPanel;