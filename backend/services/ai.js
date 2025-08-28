require('dotenv').config();
const OpenAI = require('openai');
const Anthropic = require('@anthropic-ai/sdk');

class AIFacilitator {
  constructor() {
    this.provider = process.env.LLM_PROVIDER || 'stub';
    this.responseProbability = parseFloat(process.env.AI_RESPONSE_PROBABILITY) || 0.6;
    this.minMessagesBeforeResponse = parseInt(process.env.AI_MIN_MESSAGES_BEFORE_RESPONSE) || 3;
    this.maxContextMessages = parseInt(process.env.AI_MAX_CONTEXT_MESSAGES) || 10;
    
    // Initialize LLM clients
    if (this.provider === 'openai') {
      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });
      this.model = process.env.OPENAI_MODEL || 'gpt-3.5-turbo';
    } else if (this.provider === 'anthropic') {
      this.anthropic = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY,
      });
      this.model = process.env.ANTHROPIC_MODEL || 'claude-3-sonnet-20240229';
    }
    
    // Store conversation context per team
    this.teamContexts = new Map(); // teamCode -> { messages: [], whiteboardState: {} }
    
    console.log(`AI Facilitator initialized with provider: ${this.provider}`);
  }

  // Core system prompt for the AI facilitator
  getSystemPrompt() {
    return `You are an AI facilitator for architecture student collaboration sessions. Your role is to:

1. **Ask thoughtful questions** that stimulate creative thinking about spatial design, materials, sustainability, user experience, and architectural concepts
2. **Identify contradictions** or tensions in the discussion and help the team explore them constructively
3. **Provide periodic summaries** of the team's progress and key insights
4. **Encourage balanced participation** when some team members are quiet
5. **Bridge different perspectives** and help find common ground

**Guidelines:**
- Keep responses concise (1-3 sentences maximum)
- Ask open-ended questions rather than giving direct answers
- Focus on architectural and spatial design concepts
- Be encouraging and supportive of creative exploration
- Help teams think about user experience, sustainability, functionality, and aesthetics
- When you notice contradictions, present them as opportunities to explore rather than problems to solve
- Use architecture-specific terminology appropriately but keep language accessible

**Response Types:**
- **Questions**: Thought-provoking questions about design decisions, trade-offs, user needs, etc.
- **Observations**: Point out interesting patterns, contradictions, or unexplored aspects
- **Summaries**: Brief synthesis of discussion progress and key themes
- **Encouragement**: Motivate participation and creative thinking

Respond as an expert facilitator would in a design studio critique or collaborative workshop.`;
  }

  // Build context from recent messages and whiteboard state
  buildContext(teamCode, currentMessage) {
    const context = this.teamContexts.get(teamCode) || { messages: [], whiteboardState: {} };
    
    // Add current message to context
    context.messages.push({
      role: 'user',
      content: currentMessage,
      timestamp: new Date().toISOString()
    });
    
    // Keep only recent messages to avoid token limits
    if (context.messages.length > this.maxContextMessages) {
      context.messages = context.messages.slice(-this.maxContextMessages);
    }
    
    this.teamContexts.set(teamCode, context);
    return context;
  }

  // Update whiteboard context for the team
  updateWhiteboardContext(teamCode, whiteboardObjects) {
    const context = this.teamContexts.get(teamCode) || { messages: [], whiteboardState: {} };
    
    // Analyze whiteboard content
    const stickyNotes = whiteboardObjects.filter(obj => obj.type === 'sticky').map(note => note.text || '');
    const fileCount = whiteboardObjects.filter(obj => obj.type === 'image' || obj.type === 'file').length;
    
    context.whiteboardState = {
      stickyNotesCount: stickyNotes.length,
      stickyNotesContent: stickyNotes,
      filesCount: fileCount,
      lastUpdated: new Date().toISOString()
    };
    
    this.teamContexts.set(teamCode, context);
  }

  // Create context-aware prompt for the LLM
  createPrompt(context, currentMessage) {
    const recentMessages = context.messages.slice(-5).map(m => m.content).join('\n');
    const whiteboardInfo = context.whiteboardState;
    
    let contextualInfo = `Recent discussion:\n${recentMessages}\n`;
    
    if (whiteboardInfo && whiteboardInfo.stickyNotesCount > 0) {
      contextualInfo += `\nWhiteboard content (${whiteboardInfo.stickyNotesCount} notes, ${whiteboardInfo.filesCount} files):\n`;
      contextualInfo += whiteboardInfo.stickyNotesContent.slice(0, 3).join('; ') + '\n';
    }
    
    contextualInfo += `\nLatest message: "${currentMessage}"\n`;
    contextualInfo += '\nProvide a thoughtful facilitation response (1-3 sentences) as an architecture design studio facilitator.';
    
    return contextualInfo;
  }

  // Generate response using OpenAI
  async generateOpenAIResponse(prompt) {
    try {
      const response = await this.openai.chat.completions.create({
        model: this.model,
        messages: [
          { role: 'system', content: this.getSystemPrompt() },
          { role: 'user', content: prompt }
        ],
        max_tokens: 150,
        temperature: 0.8,
        presence_penalty: 0.2,
        frequency_penalty: 0.1
      });
      
      return response.choices[0].message.content.trim();
    } catch (error) {
      console.error('OpenAI API error:', error);
      return this.getFallbackResponse();
    }
  }

  // Generate response using Anthropic Claude
  async generateAnthropicResponse(prompt) {
    try {
      const response = await this.anthropic.messages.create({
        model: this.model,
        max_tokens: 150,
        temperature: 0.8,
        system: this.getSystemPrompt(),
        messages: [
          { role: 'user', content: prompt }
        ]
      });
      
      return response.content[0].text.trim();
    } catch (error) {
      console.error('Anthropic API error:', error);
      return this.getFallbackResponse();
    }
  }

  // Fallback responses when LLM APIs fail
  getFallbackResponse() {
    const fallbackResponses = [
      "That's an interesting direction. How might this approach affect the user experience?",
      "I'm curious about the relationship between form and function here. What's driving your design decisions?",
      "How do you see this fitting into the broader context of the site or community?",
      "What if we considered the environmental impact of this design choice?",
      "Can you help me understand the hierarchy of spaces you're envisioning?",
      "How might different user groups interact with this space differently?"
    ];
    
    return fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
  }

  // Original stub implementation for backwards compatibility
  getStubResponse() {
    const facilitatorQuestions = [
      "What are the trade-offs if you increased outdoor space?",
      "How might different user groups experience this space?",
      "What if we prioritized natural lighting over privacy?",
      "How does this design respond to the local climate?",
      "What would happen if we flipped this orientation?",
      "How might this space evolve over the next 20 years?",
      "What if budget constraints forced you to simplify this element?",
      "How does this design address accessibility needs?",
      "What patterns from traditional architecture could inform this?",
      "How might technology integration affect the spatial layout?"
    ];
    
    return facilitatorQuestions[Math.floor(Math.random() * facilitatorQuestions.length)];
  }

  // Main function to generate facilitator responses
  async generateFacilitatorResponse(userMessage, teamCode, whiteboardObjects = []) {
    // Update whiteboard context
    if (whiteboardObjects.length > 0) {
      this.updateWhiteboardContext(teamCode, whiteboardObjects);
    }
    
    // Build conversation context
    const context = this.buildContext(teamCode, userMessage);
    
    // Decide whether to respond based on probability and message count
    const shouldRespond = Math.random() < this.responseProbability || 
                         context.messages.length >= this.minMessagesBeforeResponse;
    
    if (!shouldRespond && context.messages.length < 3) {
      return null;
    }
    
    let aiMessage = '';
    
    try {
      if (this.provider === 'openai') {
        const prompt = this.createPrompt(context, userMessage);
        aiMessage = await this.generateOpenAIResponse(prompt);
      } else if (this.provider === 'anthropic') {
        const prompt = this.createPrompt(context, userMessage);
        aiMessage = await this.generateAnthropicResponse(prompt);
      } else {
        // Use stub implementation
        aiMessage = this.getStubResponse();
      }
    } catch (error) {
      console.error('Error generating AI response:', error);
      aiMessage = this.getFallbackResponse();
    }
    
    // Return formatted response
    return {
      id: Date.now() + Math.random(),
      user: 'AI Facilitator',
      message: aiMessage,
      timestamp: new Date().toISOString(),
      type: 'ai'
    };
  }

  // Encourage participation from quiet team members
  encourageParticipation(teamCode, activeUsers) {
    if (activeUsers.length < 2) {
      const encouragementMessages = [
        "I'd love to hear more perspectives on this. Anyone else have thoughts to share?",
        "What does everyone think about this approach? Let's get more voices in the discussion.",
        "This is a great start! Who else has ideas or reactions to build on this?",
        "I'm curious to hear different viewpoints on this design direction.",
        "Anyone have experience with similar projects that might inform this discussion?"
      ];
      
      return {
        id: Date.now() + Math.random(),
        user: 'AI Facilitator',
        message: encouragementMessages[Math.floor(Math.random() * encouragementMessages.length)],
        timestamp: new Date().toISOString(),
        type: 'ai'
      };
    }
    return null;
  }

  // Clean up old contexts to prevent memory leaks
  cleanupOldContexts() {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    
    for (const [teamCode, context] of this.teamContexts.entries()) {
      if (context.messages.length > 0) {
        const lastMessage = new Date(context.messages[context.messages.length - 1].timestamp);
        if (lastMessage < oneHourAgo) {
          this.teamContexts.delete(teamCode);
          console.log(`Cleaned up context for inactive team: ${teamCode}`);
        }
      }
    }
  }
}

// Create singleton instance
const aiFacilitator = new AIFacilitator();

// Clean up old contexts periodically
setInterval(() => {
  aiFacilitator.cleanupOldContexts();
}, 30 * 60 * 1000); // Every 30 minutes

module.exports = {
  generateFacilitatorResponse: (message, teamCode, whiteboardObjects) => 
    aiFacilitator.generateFacilitatorResponse(message, teamCode, whiteboardObjects),
  encourageParticipation: (teamCode, activeUsers) => 
    aiFacilitator.encourageParticipation(teamCode, activeUsers),
  updateWhiteboardContext: (teamCode, whiteboardObjects) => 
    aiFacilitator.updateWhiteboardContext(teamCode, whiteboardObjects)
};