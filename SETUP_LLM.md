# LLM AI Facilitator Setup Guide

This guide explains how to integrate real LLM APIs (OpenAI GPT or Anthropic Claude) as the AI facilitator for the collaborative architecture app.

## Quick Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Copy the example environment file:
```bash
cp .env.example .env
```

Edit `.env` with your preferred configuration:

### Option A: OpenAI Integration
```env
LLM_PROVIDER=openai
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-3.5-turbo
```

### Option B: Anthropic Claude Integration  
```env
LLM_PROVIDER=anthropic
ANTHROPIC_API_KEY=your_anthropic_api_key_here
ANTHROPIC_MODEL=claude-3-sonnet-20240229
```

### Option C: Testing Mode (No API Required)
```env
LLM_PROVIDER=stub
```

### 3. Get API Keys

**For OpenAI:**
1. Go to [OpenAI API](https://platform.openai.com/)
2. Create account and navigate to API keys
3. Create new API key
4. Add billing information (required for API usage)

**For Anthropic Claude:**
1. Go to [Anthropic Console](https://console.anthropic.com/)
2. Create account and navigate to API keys  
3. Create new API key
4. Add credits to your account

### 4. Start the Application

```bash
# Backend
cd backend
npm start

# Frontend (in new terminal)
cd frontend
npm start
```

## Configuration Options

### LLM Provider Settings
- `LLM_PROVIDER`: Choose between `openai`, `anthropic`, or `stub`
- `OPENAI_MODEL`: Models like `gpt-3.5-turbo`, `gpt-4`, `gpt-4-turbo`
- `ANTHROPIC_MODEL`: Models like `claude-3-sonnet-20240229`, `claude-3-haiku-20240307`

### AI Behavior Settings
- `AI_RESPONSE_PROBABILITY`: Chance AI responds to messages (0.0-1.0, default: 0.6)
- `AI_MIN_MESSAGES_BEFORE_RESPONSE`: Min messages before AI engages (default: 3)
- `AI_MAX_CONTEXT_MESSAGES`: Max conversation history to remember (default: 10)

## How It Works

### Context-Aware Facilitation
The AI analyzes:
- **Recent conversation messages** (last 5-10 messages)
- **Whiteboard content** (sticky notes, uploaded files)
- **Team dynamics** (participation patterns)

### AI Facilitator Capabilities
1. **Thoughtful Questions**: About spatial design, materials, sustainability
2. **Contradiction Detection**: Identifies tensions in design decisions
3. **Progress Summaries**: Synthesizes team discussion themes
4. **Participation Encouragement**: Motivates quiet team members
5. **Design Critique**: Expert-level architectural facilitation

### Example AI Responses

**For discussion about open vs. private spaces:**
> "I notice tension between your privacy goals and open space concepts. How might we create zones that offer both community interaction and quiet retreat?"

**For material discussions:**
> "What's driving your material choice here? How might sustainability factor into this decision while maintaining your aesthetic vision?"

**For progress summaries:**
> "I'm seeing strong themes around biophilic design and community spaces. The main tension seems to be balancing accessibility with privacy."

## Cost Considerations

### OpenAI Pricing (Approximate)
- GPT-3.5-turbo: ~$0.001-0.002 per response
- GPT-4: ~$0.01-0.03 per response  

### Anthropic Pricing (Approximate)
- Claude 3 Haiku: ~$0.001-0.005 per response
- Claude 3 Sonnet: ~$0.005-0.015 per response

**Typical Usage**: 20-50 AI responses per hour-long session = $0.05-1.50 per session

## Troubleshooting

### "LLM_PROVIDER not found" Error
- Ensure `.env` file exists in `/backend` directory
- Check environment variable names match exactly

### API Key Errors
- Verify API key is correct and has billing/credits enabled
- Check API key permissions and rate limits
- Test API key with provider's documentation

### Fallback Behavior
- If LLM API fails, system automatically uses intelligent fallback responses
- Check console logs for API error details
- System gracefully degrades to ensure uninterrupted collaboration

### Model Selection Tips
- **For development**: Use `gpt-3.5-turbo` or `claude-3-haiku` (faster, cheaper)
- **For production**: Use `gpt-4` or `claude-3-sonnet` (higher quality responses)
- **For testing**: Use `stub` provider (no API required)

## Advanced Configuration

### Custom Response Probability
Adjust how frequently the AI responds:
```env
AI_RESPONSE_PROBABILITY=0.8  # More active AI
AI_RESPONSE_PROBABILITY=0.3  # Less frequent AI responses
```

### Memory Management
Control conversation context:
```env
AI_MAX_CONTEXT_MESSAGES=15  # Longer memory (more expensive)
AI_MAX_CONTEXT_MESSAGES=5   # Shorter memory (cheaper)
```

### Multiple Provider Support
You can switch providers anytime by changing `LLM_PROVIDER` and restarting the server.

## Security Notes

- Never commit `.env` files to version control
- Use environment-specific API keys (dev/staging/production)
- Monitor API usage and set billing alerts
- Rotate API keys periodically
- Consider using API key with restricted permissions

The LLM integration provides intelligent, context-aware facilitation that enhances collaborative architectural design sessions with expert-level guidance and thoughtful questioning.