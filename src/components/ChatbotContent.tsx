import React, { useState, useRef, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Bot, User, ImagePlus, X, Mic, MicOff, Volume2, VolumeX, Loader2 } from "lucide-react";
import { geminiChatService, ChatMessage } from '@/services/geminiService';
import { VoiceService } from '@/services/voiceService';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  image?: string;
  imageFile?: File;
  isThinking?: boolean;
}

const ChatbotContent = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hello! I\'m FarmGaze AI Assistant. How can I help you with your farming needs today? You can type or use voice commands!',
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [isListening, setIsListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceService] = useState(() => new VoiceService());
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      const scrollElement = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight;
      }
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize voice service
  useEffect(() => {
    const initVoice = () => {
      voiceService.initSpeechRecognition({
        onResult: (transcript: string) => {
          setInputValue(transcript);
          setIsListening(false);
        },
        onError: (error: string) => {
          console.error('Voice recognition error:', error);
          setIsListening(false);
        },
        onStart: () => {
          setIsListening(true);
        },
        onEnd: () => {
          setIsListening(false);
        }
      });
    };

    if (voiceService.getIsSupported()) {
      initVoice();
    } else {
      setVoiceEnabled(false);
    }
  }, [voiceService]);

  const getBotResponse = async (userMessage: string, hasImage: boolean = false, imageData?: string): Promise<string> => {
    try {
      // Use Gemini AI service for intelligent responses
      const response = await geminiChatService.sendMessage(userMessage, hasImage, imageData);
      return response;
    } catch (error) {
      console.error('Error getting AI response:', error);
      // Fallback to basic responses
      return getBotResponseFallback(userMessage, hasImage);
    }
  };

  const getBotResponseFallback = (userMessage: string, hasImage: boolean = false): string => {
    const lowerMessage = userMessage.toLowerCase();
    
    if (hasImage) {
      return 'I can see you\'ve uploaded an image! I can help analyze crop images, identify plant diseases, assess plant health, or provide insights about soil conditions. What would you like me to analyze in this image?';
    } else if (lowerMessage.includes('crop') || lowerMessage.includes('farming')) {
      return 'I can help you with crop recommendations based on your soil conditions, climate, and location. What specific crop information do you need?';
    } else if (lowerMessage.includes('weather')) {
      return 'I can provide weather forecasts and help you plan your farming activities accordingly. Would you like current weather conditions or forecasts?';
    } else if (lowerMessage.includes('irrigation') || lowerMessage.includes('water')) {
      return 'I can assist with irrigation scheduling and water management. What\'s your current irrigation challenge?';
    } else if (lowerMessage.includes('soil')) {
      return 'I can help analyze soil conditions including pH, nutrients, and moisture levels. Do you have specific soil data you\'d like me to analyze?';
    } else if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
      return 'Hello! I\'m here to help with all your farming needs. You can ask me about crops, weather, irrigation, soil analysis, and more!';
    } else {
      return 'I\'m here to help with farming-related questions! You can ask me about crop recommendations, weather forecasts, irrigation scheduling, soil analysis, and more. What would you like to know?';
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() && !selectedImage) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue || (selectedImage ? 'Uploaded an image' : ''),
      sender: 'user',
      timestamp: new Date(),
      image: imagePreview,
      imageFile: selectedImage || undefined
    };

    setMessages(prev => [...prev, userMessage]);
    const messageText = inputValue;
    const hasImage = !!selectedImage;
    let imageData = '';
    
    if (selectedImage) {
      // Convert image to base64 for AI analysis
      const reader = new FileReader();
      reader.onload = (e) => {
        imageData = e.target?.result as string;
      };
      reader.readAsDataURL(selectedImage);
    }
    
    setInputValue('');
    setSelectedImage(null);
    setImagePreview('');
    setIsTyping(true);

    try {
      // Get AI response
      const botResponseText = await getBotResponse(messageText, hasImage, imageData);
      
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: botResponseText,
        sender: 'bot',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);

      // Speak the response if voice is enabled
      if (voiceEnabled && voiceService.isSpeechSynthesisSupported()) {
        setIsSpeaking(true);
        voiceService.speak(botResponseText, {
          onEnd: () => setIsSpeaking(false),
          onError: () => setIsSpeaking(false)
        });
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Voice control functions
  const toggleVoiceRecording = () => {
    if (isListening) {
      voiceService.stopListening();
      setIsListening(false);
    } else {
      voiceService.startListening();
    }
  };

  const toggleSpeech = () => {
    if (isSpeaking) {
      voiceService.stopSpeaking();
      setIsSpeaking(false);
    } else {
      setVoiceEnabled(!voiceEnabled);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeSelectedImage = () => {
    setSelectedImage(null);
    setImagePreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const triggerImageUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900">
      {/* Chat Messages */}
      <ScrollArea ref={scrollAreaRef} className="flex-1 p-4">
        <div className="space-y-6">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${
                message.sender === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {message.sender === 'bot' && (
                <div className="flex gap-3 max-w-[85%]">
                  {/* Bot Avatar */}
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                  
                  {/* Bot Message */}
                  <div className="flex flex-col">
                    <div className="bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 rounded-2xl rounded-tl-none shadow-lg border border-gray-200 dark:border-gray-600 px-3 py-2">
                      {message.image && (
                        <div className="mb-2">
                          <img 
                            src={message.image} 
                            alt="Uploaded content" 
                            className="max-w-full h-auto rounded-lg max-h-32 object-cover border border-gray-200 dark:border-gray-600"
                          />
                        </div>
                      )}
                      <div className="prose prose-xs dark:prose-invert max-w-none">
                        {message.sender === 'bot' ? (
                          <div className="whitespace-pre-wrap leading-relaxed text-sm">
                            {message.text.split('\n').map((line, index) => (
                              <p 
                                key={index} 
                                className="mb-2 last:mb-0"
                                style={{ 
                                  animation: `fadeIn 0.3s ease-out forwards`,
                                  animationDelay: `${index * 0.1}s`
                                }}
                              >
                                {line.replace(/\*\*/g, '').replace(/\*/g, '')}
                              </p>
                            ))}
                          </div>
                        ) : (
                          <p className="whitespace-pre-wrap leading-relaxed text-sm">
                            {message.text.replace(/\*\*/g, '').replace(/\*/g, '')}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400 mt-1 ml-2">
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              )}
              
              {message.sender === 'user' && (
                <div className="flex gap-3 max-w-[85%]">
                  {/* User Message */}
                  <div className="flex flex-col items-end">
                    <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-2xl rounded-tr-none shadow-lg px-3 py-2">
                      {message.image && (
                        <div className="mb-2">
                          <img 
                            src={message.image} 
                            alt="Uploaded content" 
                            className="max-w-full h-auto rounded-lg max-h-32 object-cover border border-white/20"
                          />
                        </div>
                      )}
                      <div className="prose prose-xs prose-invert max-w-none">
                        <p className="whitespace-pre-wrap leading-relaxed text-sm">
                          {message.text.replace(/\*\*/g, '').replace(/\*/g, '')}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400 mt-1 mr-2">
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  
                  {/* User Avatar */}
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center shadow-lg">
                    <User className="h-4 w-4 text-white" />
                  </div>
                </div>
              )}
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="flex gap-3 max-w-[85%]">
                {/* Bot Avatar */}
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg">
                  <Bot className="h-4 w-4 text-white" />
                </div>
                
                {/* Typing Indicator */}
                <div className="bg-white dark:bg-gray-700 rounded-2xl rounded-tl-none shadow-lg border border-gray-200 dark:border-gray-600 px-3 py-2">
                  <div className="flex items-center space-x-2">
                    <div className="flex space-x-1">
                      <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                    <span className="text-xs text-gray-600 dark:text-gray-300 ml-2">AI is thinking...</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Image Preview */}
      {selectedImage && (
        <div className="p-2 border-t border-gray-200 dark:border-gray-700 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
          <div className="relative inline-block">
            <img 
              src={imagePreview} 
              alt="Preview" 
              className="max-w-16 max-h-16 object-cover rounded-lg border-2 border-dashed border-blue-300 dark:border-blue-500"
            />
            <Button
              variant="destructive"
              size="sm"
              className="absolute -top-1.5 -right-1.5 h-5 w-5 p-0 rounded-full shadow-md"
              onClick={removeSelectedImage}
            >
              <X className="h-2.5 w-2.5" />
            </Button>
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="p-2 border-t border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
        <div className="flex items-center gap-1.5 mb-1.5">
          {/* Voice Recording Button */}
          {voiceService.getIsSupported() && (
            <Button
              variant={isListening ? "destructive" : "outline"}
              size="sm"
              onClick={toggleVoiceRecording}
              className={`h-8 w-8 p-0 flex-shrink-0 rounded-full ${isListening ? 'animate-pulse' : ''}`}
              title={isListening ? "Stop Recording" : "Start Voice Recording"}
            >
              {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            </Button>
          )}
          
          {/* Image Upload Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={triggerImageUpload}
            className="h-8 w-8 p-0 flex-shrink-0 rounded-full"
          >
            <ImagePlus className="h-3.5 w-3.5" />
          </Button>
          
          {/* Text Input */}
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder={isListening ? "Listening..." : "Ask me about farming..."}
            className="flex-1 rounded-full px-3 py-1.5 text-sm border-2 border-gray-300 focus:border-blue-500 dark:border-gray-600 dark:focus:border-blue-400"
            disabled={isListening}
          />
          
          {/* Voice/Speaker Toggle */}
          {voiceService.isSpeechSynthesisSupported() && (
            <Button
              variant="outline"
              size="sm"
              onClick={toggleSpeech}
              className={`h-8 w-8 p-0 flex-shrink-0 rounded-full ${isSpeaking ? 'animate-pulse' : ''}`}
              title={voiceEnabled ? (isSpeaking ? "Stop Speaking" : "Voice Enabled") : "Voice Disabled"}
            >
              {voiceEnabled && !isSpeaking ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            </Button>
          )}
          
          {/* Send Button */}
          <Button
            onClick={handleSendMessage}
            disabled={(!inputValue.trim() && !selectedImage) || isTyping}
            className="h-8 w-8 p-0 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white flex-shrink-0 rounded-full shadow-md hover:shadow-lg transition-all duration-200"
          >
            {isTyping ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
          </Button>
        </div>
        
        {/* Voice Status Indicator */}
        {isListening && (
          <div className="text-xs text-blue-600 dark:text-blue-400 mb-1.5 flex items-center gap-1">
            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></div>
            Listening... Speak now!
          </div>
        )}
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
        />
      </div>
    </div>
  );
};

export default ChatbotContent;