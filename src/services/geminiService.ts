import { GoogleGenerativeAI } from '@google/generative-ai';
import { agenticService, AgenticCapabilities } from './agenticService';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI('AIzaSyC1OTuxHbMtnI91lA5seeLkarnzDFYTE9s');

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface ChatContext {
  messages: ChatMessage[];
  siteKnowledge: string;
}

// Site knowledge base - comprehensive information about FarmGaze
const SITE_KNOWLEDGE = `
FarmGaze Agricultural Platform Knowledge Base:

1. ABOUT FARMGAZE:
FarmGaze is a comprehensive smart farming platform that provides modern farmers with advanced tools and insights to make informed decisions, increase productivity, and promote sustainable agriculture practices.

2. CORE FEATURES & SERVICES:
- Maps: Interactive agricultural maps showing rainfall distribution, temperature zones, soil types, crop zones, irrigation coverage, and agricultural productivity across India
- Weather: Real-time weather data and forecasts specifically designed for farming needs
- Information: Comprehensive crop information database with detailed growing guides
- Products: Agricultural products, equipment catalog, and smart farming solutions
- News: Latest agricultural news, market trends, government policies, and research updates
- Services: Expert consultation, precision farming, smart irrigation, soil analysis, and crop monitoring

3. CROP DATABASE:
Extensive information on crops including:
- Cereals: Rice, Wheat, Maize
- Pulses: Chickpea, Kidney Beans, Pigeon Peas, Moth Beans, Mung Bean, Black Gram, Lentil
- Fruits: Pomegranate, Banana, Mango, Grapes, Watermelon, Muskmelon, Apple, Orange, Papaya
- Cash Crops: Cotton, Jute, Coconut

Each crop entry includes: temperature requirements, rainfall needs, season, soil type, duration, expected yield, market information, and special growing notes.

4. AGRICULTURAL ZONES IN INDIA:
- Hot Arid Zone: Rajasthan, parts of Gujarat (45°C+ summers) - drought-resistant crops
- Hot Semi-Arid Zone: Maharashtra, Karnataka, Andhra Pradesh (25-40°C) - cotton, groundnut
- Tropical Zone: Most of peninsular India (20-35°C) - rice, sugarcane, tropical fruits
- Sub-Tropical Zone: Indo-Gangetic plains (15-30°C) - wheat, rice, vegetables
- Temperate Zone: Himalayan foothills (10-25°C) - apples, cherries, temperate vegetables
- Cold Arid Zone: Ladakh, parts of Himachal Pradesh (below freezing) - special practices

5. SMART FARMING SOLUTIONS:
- Automated irrigation systems
- Soil health monitoring
- Precision farming techniques
- Resource optimization
- AI-powered predictions
- Disease outbreak forecasting
- Market price predictions
- Weather pattern analysis

6. TEAM:
- Abhishek Kumar: GenAI expert creating intuitive user interfaces

7. PLATFORM CAPABILITIES:
- Interactive maps and visualizations
- Real-time weather monitoring
- Crop recommendation system
- Market analysis and pricing
- Sustainable farming practices
- Government policy updates
- Research insights
- Expert consultation services

The platform is designed to modernize farming practices and help farmers achieve better yields while promoting sustainable agriculture.
`;

class GeminiChatService {
  private model: any;
  private chatHistory: ChatMessage[] = [];
  private userId: string = 'default-user';
  private sessionId: string = Date.now().toString();

  constructor() {
    this.model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  }

  // Get enhanced prompt with agentic context
  private getEnhancedPromptWithAgentic(userMessage: string, hasImage: boolean, intent: any, suggestions: any, userProfile: any): string {
    const contextualPrompt = `
You are FarmGaze AI Assistant, an advanced agricultural AI with agentic capabilities helping farmers with comprehensive farming guidance.

USER CONTEXT:
- Intent: ${intent.intent} (confidence: ${intent.confidence})
- Detected entities: ${JSON.stringify(intent.entities)}
- User profile: ${userProfile.experienceLevel || 'unknown'} level farmer
- Location: ${userProfile.location || 'not specified'}
- Preferred crops: ${userProfile.preferredCrops?.join(', ') || 'none specified'}

CONVERSATION SUGGESTIONS:
- Next questions: ${suggestions.nextQuestions?.join(', ') || 'none'}
- Relevant features: ${suggestions.relevantFeatures?.join(', ') || 'none'}
- Suggestions: ${suggestions.suggestions?.join(', ') || 'none'}

SITE KNOWLEDGE:
${SITE_KNOWLEDGE}

CONVERSATION HISTORY:
${this.chatHistory.map(msg => `${msg.role}: ${msg.content}`).join('\n')}

USER CAPABILITIES:
- The user can interact via text or voice commands
- They can upload images for analysis
- They have access to all FarmGaze platform features

RESPONSE GUIDELINES:
1. Be helpful, knowledgeable, and farmer-friendly
2. Use the detected intent to provide targeted advice
3. Reference user's profile and preferences when relevant
4. Provide specific, actionable advice based on entities detected
5. Suggest relevant FarmGaze platform features from the suggestions
6. Keep responses appropriate for the user's experience level
7. Always be encouraging and supportive
8. If asked about crops, provide specific details from the database
9. For weather/location queries, reference the agricultural zones
10. Proactively suggest next steps based on conversation suggestions

${hasImage ? 'The user has uploaded an image. Analyze it and provide relevant agricultural insights based on the detected intent and context.' : ''}

USER MESSAGE: ${userMessage}

Respond as the FarmGaze AI Assistant with agentic capabilities:`;

    return contextualPrompt;
  }

  // Send message to Gemini AI with agentic capabilities
  async sendMessage(message: string, hasImage: boolean = false, imageData?: string): Promise<string> {
    try {
      // Add user message to history
      this.chatHistory.push({
        role: 'user',
        content: message,
        timestamp: new Date()
      });

      // Get agentic context and intent
      const intent = await agenticService.recognizeIntent(message);
      const conversationContext = agenticService.getConversationContext(this.sessionId, this.userId);
      const userProfile = agenticService.getUserProfile(this.userId);
      
      // Update conversation context
      agenticService.updateConversationContext(this.sessionId, {
        id: Date.now().toString(),
        text: message,
        sender: 'user',
        timestamp: new Date(),
        intent: intent.intent,
        entities: intent.entities
      });

      // Get conversation suggestions
      const suggestions = await agenticService.manageConversation(conversationContext);
      
      // Enhanced prompt with agentic context
      const enhancedPrompt = this.getEnhancedPromptWithAgentic(message, hasImage, intent, suggestions, userProfile);

      let result;
      if (hasImage && imageData) {
        // Handle image analysis
        const imagePart = {
          inlineData: {
            data: imageData.split(',')[1], // Remove data:image/jpeg;base64, prefix
            mimeType: 'image/jpeg'
          }
        };
        result = await this.model.generateContent([enhancedPrompt, imagePart]);
      } else {
        // Handle text-only message
        result = await this.model.generateContent(enhancedPrompt);
      }

      let response = result.response.text();
      
      // Personalize response using agentic service
      response = agenticService.personalizeResponse(response, userProfile);

      // Add assistant response to history
      this.chatHistory.push({
        role: 'assistant',
        content: response,
        timestamp: new Date()
      });

      // Learn from interaction
      agenticService.learnFromInteraction({
        userId: this.userId,
        message,
        response,
        context: { intent, suggestions }
      });

      // Update conversation context with bot response
      agenticService.updateConversationContext(this.sessionId, {
        id: (Date.now() + 1).toString(),
        text: response,
        sender: 'assistant',
        timestamp: new Date()
      });

      // Keep only last 10 messages for context
      if (this.chatHistory.length > 10) {
        this.chatHistory = this.chatHistory.slice(-10);
      }

      return response;
    } catch (error) {
      console.error('Gemini AI Error:', error);
      return this.getFallbackResponse(message, hasImage);
    }
  }

  // Fallback response when API fails
  private getFallbackResponse(message: string, hasImage: boolean): string {
    const lowerMessage = message.toLowerCase();

    if (hasImage) {
      return 'I can see you\'ve uploaded an image! While I\'m having trouble connecting to my AI services right now, I can help you with general crop analysis. Please describe what you see in the image, and I\'ll provide relevant farming advice based on FarmGaze\'s extensive agricultural database.';
    }

    // Intelligent fallback responses based on FarmGaze knowledge
    if (lowerMessage.includes('crop') || lowerMessage.includes('farming')) {
      return 'Based on FarmGaze\'s extensive crop database, I can help you with information about various crops including cereals (rice, wheat, maize), pulses (chickpea, lentils), fruits (mango, banana, apple), and cash crops (cotton, jute). What specific crop information do you need?';
    }

    if (lowerMessage.includes('weather')) {
      return 'FarmGaze provides real-time weather data and forecasts designed specifically for farming needs. You can check current conditions and plan your farming activities accordingly. Would you like information about weather patterns for specific crops or regions?';
    }

    if (lowerMessage.includes('soil') || lowerMessage.includes('irrigation')) {
      return 'FarmGaze offers comprehensive soil analysis and smart irrigation solutions. Our platform covers different soil types across agricultural zones in India, from clayey loam for rice to sandy loam for various other crops. What specific soil or irrigation guidance do you need?';
    }

    if (lowerMessage.includes('maps') || lowerMessage.includes('zone')) {
      return 'FarmGaze\'s interactive maps show agricultural zones across India, including hot arid zones (Rajasthan), tropical zones (peninsular India), and temperate zones (Himalayan foothills). Each zone has specific crop recommendations and farming practices. Which zone are you interested in?';
    }

    return 'I\'m here to help with all your farming needs using FarmGaze\'s comprehensive agricultural platform! You can ask me about crop information, weather forecasts, soil analysis, irrigation planning, and much more. You can also explore our Maps, Weather, Information, and Products sections. What would you like to know?';
  }

  // Get conversation history
  getHistory(): ChatMessage[] {
    return this.chatHistory;
  }

  // Clear conversation history
  clearHistory(): void {
    this.chatHistory = [];
  }

  // Get site knowledge for training
  getSiteKnowledge(): string {
    return SITE_KNOWLEDGE;
  }

  // Set user information for personalization
  setUserInfo(userId: string, sessionId?: string): void {
    this.userId = userId;
    if (sessionId) {
      this.sessionId = sessionId;
    }
  }

  // Get conversation suggestions
  async getConversationSuggestions(): Promise<string[]> {
    const userProfile = agenticService.getUserProfile(this.userId);
    return agenticService.generateProactiveSuggestions(userProfile);
  }

  // Update user preferences
  updateUserPreferences(preferences: any): void {
    const userProfile = agenticService.getUserProfile(this.userId);
    userProfile.preferences = { ...userProfile.preferences, ...preferences };
  }
}

export const geminiChatService = new GeminiChatService();
export default geminiChatService;