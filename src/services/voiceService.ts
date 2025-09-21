import { useSpeechRecognition, useSpeechSynthesis } from 'react-speech-kit';

// Extend Window interface for speech recognition
declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

export interface VoiceServiceConfig {
  onResult: (transcript: string) => void;
  onError?: (error: string) => void;
  onStart?: () => void;
  onEnd?: () => void;
}

export class VoiceService {
  private speechRecognition: any;
  private speechSynthesis: any;
  private isListening: boolean = false;
  private isSupported: boolean = false;

  constructor() {
    this.checkSupport();
  }

  private checkSupport() {
    this.isSupported = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
    if (!this.isSupported) {
      console.warn('Speech recognition not supported in this browser');
    }
  }

  // Initialize speech recognition
  initSpeechRecognition(config: VoiceServiceConfig) {
    if (!this.isSupported) {
      config.onError?.('Speech recognition is not supported in this browser');
      return null;
    }

    try {
      const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
      this.speechRecognition = new SpeechRecognition();
      
      this.speechRecognition.continuous = false;
      this.speechRecognition.interimResults = false;
      this.speechRecognition.lang = 'en-US';

      this.speechRecognition.onstart = () => {
        this.isListening = true;
        config.onStart?.();
      };

      this.speechRecognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        config.onResult(transcript);
      };

      this.speechRecognition.onerror = (event: any) => {
        this.isListening = false;
        config.onError?.(`Speech recognition error: ${event.error}`);
      };

      this.speechRecognition.onend = () => {
        this.isListening = false;
        config.onEnd?.();
      };

      return this.speechRecognition;
    } catch (error) {
      config.onError?.('Failed to initialize speech recognition');
      return null;
    }
  }

  // Start listening
  startListening() {
    if (this.speechRecognition && !this.isListening) {
      try {
        this.speechRecognition.start();
      } catch (error) {
        console.error('Error starting speech recognition:', error);
      }
    }
  }

  // Stop listening
  stopListening() {
    if (this.speechRecognition && this.isListening) {
      this.speechRecognition.stop();
    }
  }

  // Check if currently listening
  getIsListening(): boolean {
    return this.isListening;
  }

  // Check if speech recognition is supported
  getIsSupported(): boolean {
    return this.isSupported;
  }

  // Text-to-speech functionality
  speak(text: string, options?: {
    voice?: SpeechSynthesisVoice;
    rate?: number;
    pitch?: number;
    volume?: number;
    onEnd?: () => void;
    onError?: (error: string) => void;
  }) {
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      
      // Set voice options
      if (options?.voice) utterance.voice = options.voice;
      utterance.rate = options?.rate || 1;
      utterance.pitch = options?.pitch || 1;
      utterance.volume = options?.volume || 1;

      // Set event handlers
      utterance.onend = () => options?.onEnd?.();
      utterance.onerror = (event) => options?.onError?.(`Speech synthesis error: ${event.error}`);

      // Speak the text
      window.speechSynthesis.speak(utterance);
    } else {
      options?.onError?.('Speech synthesis not supported in this browser');
    }
  }

  // Get available voices
  getVoices(): SpeechSynthesisVoice[] {
    if ('speechSynthesis' in window) {
      return window.speechSynthesis.getVoices();
    }
    return [];
  }

  // Stop any ongoing speech
  stopSpeaking() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  // Check if speech synthesis is supported
  isSpeechSynthesisSupported(): boolean {
    return 'speechSynthesis' in window;
  }
}

// React hook for voice functionality
export const useVoiceService = (config: VoiceServiceConfig) => {
  const voiceService = new VoiceService();
  
  // Initialize speech recognition
  const speechRecognition = voiceService.initSpeechRecognition(config);

  return {
    startListening: () => voiceService.startListening(),
    stopListening: () => voiceService.stopListening(),
    isListening: voiceService.getIsListening(),
    isSupported: voiceService.getIsSupported(),
    speak: (text: string, options?: any) => voiceService.speak(text, options),
    stopSpeaking: () => voiceService.stopSpeaking(),
    getVoices: () => voiceService.getVoices(),
    isSpeechSynthesisSupported: () => voiceService.isSpeechSynthesisSupported(),
  };
};

export default VoiceService;