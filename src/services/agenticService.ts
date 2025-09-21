// Enhanced Agentic Service for FarmGaze Chatbot
// Provides conversation memory, user preferences, and advanced AI capabilities

export interface UserProfile {
  id: string;
  name?: string;
  location?: string;
  farmType?: string;
  preferredCrops?: string[];
  farmSize?: string;
  experienceLevel?: 'beginner' | 'intermediate' | 'advanced';
  lastInteraction: Date;
  preferences: {
    voiceEnabled: boolean;
    language: string;
    responseStyle: 'brief' | 'detailed' | 'technical';
  };
}

export interface ConversationContext {
  sessionId: string;
  userId: string;
  messages: Array<{
    id: string;
    text: string;
    sender: 'user' | 'assistant';
    timestamp: Date;
    intent?: string;
    entities?: Record<string, any>;
  }>;
  currentTopic?: string;
  userGoals?: string[];
  farmingContext?: {
    season?: string;
    currentCrops?: string[];
    challenges?: string[];
    location?: string;
  };
  lastActive: Date;
}

export interface AgenticCapabilities {
  // Intent Recognition
  recognizeIntent(message: string): Promise<{
    intent: string;
    confidence: number;
    entities: Record<string, any>;
  }>;
  
  // Conversation Management
  manageConversation(context: ConversationContext): Promise<{
    suggestions: string[];
    nextQuestions: string[];
    relevantFeatures: string[];
  }>;
  
  // Personalization
  personalizeResponse(response: string, userProfile: UserProfile): string;
  
  // Learning and Adaptation
  learnFromInteraction(interaction: any): void;
}

class AgenticChatbotService implements AgenticCapabilities {
  private conversations: Map<string, ConversationContext> = new Map();
  private userProfiles: Map<string, UserProfile> = new Map();

  // Intent patterns for agricultural conversations
  private intentPatterns = {
    crop_recommendation: [
      'what crop', 'which crop', 'best crop', 'crop suggestion', 
      'should i plant', 'recommend crop', 'crop for my farm'
    ],
    weather_inquiry: [
      'weather', 'rain', 'temperature', 'climate', 'forecast',
      'when to plant', 'weather forecast'
    ],
    soil_analysis: [
      'soil', 'ph level', 'nutrients', 'soil health', 'soil type',
      'soil test', 'fertilizer'
    ],
    pest_disease: [
      'pest', 'disease', 'insect', 'bug', 'fungal', 'infection',
      'plant problem', 'leaf spots'
    ],
    irrigation: [
      'water', 'irrigation', 'watering', 'drought', 'moisture',
      'water schedule', 'irrigation system'
    ],
    market_price: [
      'price', 'market', 'sell', 'cost', 'profit', 'market rate',
      'msp', 'minimum support price'
    ],
    farming_technique: [
      'technique', 'method', 'practice', 'organic farming',
      'sustainable', 'precision farming'
    ],
    general_greeting: [
      'hello', 'hi', 'hey', 'good morning', 'good afternoon',
      'greetings', 'namaste'
    ]
  };

  // Recognize user intent from message
  async recognizeIntent(message: string): Promise<{
    intent: string;
    confidence: number;
    entities: Record<string, any>;
  }> {
    const lowerMessage = message.toLowerCase();
    let bestMatch = { intent: 'general_inquiry', confidence: 0 };
    
    for (const [intent, patterns] of Object.entries(this.intentPatterns)) {
      for (const pattern of patterns) {
        if (lowerMessage.includes(pattern)) {
          const confidence = pattern.length / message.length;
          if (confidence > bestMatch.confidence) {
            bestMatch = { intent, confidence };
          }
        }
      }
    }

    // Extract entities (crops, locations, etc.)
    const entities = this.extractEntities(message);

    return {
      intent: bestMatch.intent,
      confidence: Math.min(bestMatch.confidence * 2, 1), // Normalize confidence
      entities
    };
  }

  // Extract entities from user message
  private extractEntities(message: string): Record<string, any> {
    const entities: Record<string, any> = {};
    const lowerMessage = message.toLowerCase();

    // Extract crop names
    const crops = [
      'rice', 'wheat', 'maize', 'chickpea', 'kidney beans', 'pigeon peas',
      'mango', 'banana', 'apple', 'orange', 'cotton', 'sugarcane',
      'tomato', 'potato', 'onion', 'garlic', 'chili', 'corn'
    ];
    
    entities.crops = crops.filter(crop => lowerMessage.includes(crop));

    // Extract locations (states/regions)
    const locations = [
      'punjab', 'haryana', 'uttar pradesh', 'bihar', 'west bengal',
      'maharashtra', 'gujarat', 'rajasthan', 'karnataka', 'tamil nadu',
      'andhra pradesh', 'telangana', 'kerala', 'odisha', 'madhya pradesh'
    ];
    
    entities.location = locations.find(loc => lowerMessage.includes(loc));

    // Extract seasons
    const seasons = ['kharif', 'rabi', 'zaid', 'summer', 'winter', 'monsoon'];
    entities.season = seasons.find(season => lowerMessage.includes(season));

    // Extract farming methods
    const methods = ['organic', 'hydroponic', 'precision', 'sustainable', 'traditional'];
    entities.farmingMethod = methods.find(method => lowerMessage.includes(method));

    return entities;
  }

  // Manage conversation flow and provide suggestions
  async manageConversation(context: ConversationContext): Promise<{
    suggestions: string[];
    nextQuestions: string[];
    relevantFeatures: string[];
  }> {
    const lastMessage = context.messages[context.messages.length - 1];
    const intent = await this.recognizeIntent(lastMessage?.text || '');

    let suggestions: string[] = [];
    let nextQuestions: string[] = [];
    let relevantFeatures: string[] = [];

    switch (intent.intent) {
      case 'crop_recommendation':
        suggestions = [
          'Check soil type compatibility',
          'Consider local climate conditions',
          'Review market demand',
          'Analyze water requirements'
        ];
        nextQuestions = [
          'What is your farm size?',
          'What season are you planning to plant?',
          'Do you have irrigation facilities?'
        ];
        relevantFeatures = ['Information', 'Maps', 'Weather'];
        break;

      case 'weather_inquiry':
        suggestions = [
          'Check 7-day forecast',
          'Plan irrigation schedule',
          'Monitor temperature trends',
          'Track rainfall patterns'
        ];
        nextQuestions = [
          'Which crops are you currently growing?',
          'Do you need specific weather alerts?'
        ];
        relevantFeatures = ['Weather', 'Maps'];
        break;

      case 'soil_analysis':
        suggestions = [
          'Test soil pH levels',
          'Check nutrient content',
          'Assess drainage capacity',
          'Plan fertilizer application'
        ];
        nextQuestions = [
          'When did you last test your soil?',
          'What crops do you plan to grow?'
        ];
        relevantFeatures = ['Information', 'Products'];
        break;

      default:
        suggestions = [
          'Explore crop information',
          'Check weather conditions',
          'Browse farming products',
          'Read latest agricultural news'
        ];
        nextQuestions = [
          'What farming challenge are you facing?',
          'What information would be most helpful?'
        ];
        relevantFeatures = ['Maps', 'Weather', 'Information', 'Products', 'News'];
    }

    return { suggestions, nextQuestions, relevantFeatures };
  }

  // Personalize response based on user profile
  personalizeResponse(response: string, userProfile: UserProfile): string {
    let personalizedResponse = response;

    // Add personal touches based on profile
    if (userProfile.name) {
      personalizedResponse = personalizedResponse.replace(
        'Hello!', 
        `Hello ${userProfile.name}!`
      );
    }

    // Adjust response style
    switch (userProfile.preferences.responseStyle) {
      case 'brief':
        // Shorten response to key points
        const sentences = personalizedResponse.split('. ');
        personalizedResponse = sentences.slice(0, 2).join('. ') + '.';
        break;
      
      case 'technical':
        // Add technical details where appropriate
        if (personalizedResponse.includes('soil')) {
          personalizedResponse += ' Consider testing pH levels (6.0-7.5 optimal for most crops) and NPK ratios.';
        }
        break;
    }

    // Add location-specific advice if available
    if (userProfile.location && personalizedResponse.includes('crop')) {
      personalizedResponse += ` For ${userProfile.location}, consider local agricultural guidelines and soil conditions.`;
    }

    return personalizedResponse;
  }

  // Learn from user interactions
  learnFromInteraction(interaction: {
    userId: string;
    message: string;
    response: string;
    feedback?: 'positive' | 'negative';
    context?: any;
  }): void {
    // Store interaction for learning (in a real app, this would use a database)
    const timestamp = new Date();
    
    // Update user profile based on interaction
    const profile = this.getUserProfile(interaction.userId);
    profile.lastInteraction = timestamp;

    // Learn from feedback
    if (interaction.feedback) {
      // In a real implementation, this would update ML models
      console.log(`Learning from ${interaction.feedback} feedback for user ${interaction.userId}`);
    }

    // Extract and store entities/preferences
    const entities = this.extractEntities(interaction.message);
    if (entities.crops && entities.crops.length > 0) {
      profile.preferredCrops = [...(profile.preferredCrops || []), ...entities.crops];
      // Remove duplicates
      profile.preferredCrops = [...new Set(profile.preferredCrops)];
    }

    if (entities.location) {
      profile.location = entities.location;
    }

    this.userProfiles.set(interaction.userId, profile);
  }

  // Get or create user profile
  getUserProfile(userId: string): UserProfile {
    if (!this.userProfiles.has(userId)) {
      const newProfile: UserProfile = {
        id: userId,
        lastInteraction: new Date(),
        preferences: {
          voiceEnabled: true,
          language: 'en',
          responseStyle: 'detailed'
        }
      };
      this.userProfiles.set(userId, newProfile);
    }
    return this.userProfiles.get(userId)!;
  }

  // Get or create conversation context
  getConversationContext(sessionId: string, userId: string): ConversationContext {
    if (!this.conversations.has(sessionId)) {
      const newContext: ConversationContext = {
        sessionId,
        userId,
        messages: [],
        lastActive: new Date()
      };
      this.conversations.set(sessionId, newContext);
    }
    return this.conversations.get(sessionId)!;
  }

  // Update conversation context
  updateConversationContext(sessionId: string, message: any): void {
    const context = this.conversations.get(sessionId);
    if (context) {
      context.messages.push(message);
      context.lastActive = new Date();
      
      // Keep only last 20 messages for performance
      if (context.messages.length > 20) {
        context.messages = context.messages.slice(-20);
      }
    }
  }

  // Generate proactive suggestions
  generateProactiveSuggestions(userProfile: UserProfile): string[] {
    const suggestions: string[] = [];
    const currentMonth = new Date().getMonth() + 1; // 1-12

    // Seasonal suggestions
    if (currentMonth >= 6 && currentMonth <= 9) { // Kharif season
      suggestions.push('It\'s Kharif season! Consider planting rice, cotton, or sugarcane.');
    } else if (currentMonth >= 10 && currentMonth <= 3) { // Rabi season
      suggestions.push('Rabi season is here! Wheat, chickpea, and mustard are good options.');
    }

    // Location-based suggestions
    if (userProfile.location) {
      suggestions.push(`Check weather forecast for ${userProfile.location}`);
    }

    // Experience-based suggestions
    if (userProfile.experienceLevel === 'beginner') {
      suggestions.push('New to farming? Start with our beginner-friendly crop guides.');
    }

    return suggestions;
  }
}

export const agenticService = new AgenticChatbotService();
export default agenticService;