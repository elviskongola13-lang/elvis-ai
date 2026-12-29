import type { LanguagePreference, VoiceLanguagePreference } from '../types';

export interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence?: number;
}

export interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

export interface SpeechRecognitionResultListLike {
  length: number;
  [index: number]: SpeechRecognitionResultLike;
}

export interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: SpeechRecognitionResultListLike;
}

export interface SpeechRecognitionErrorEventLike {
  error: string;
  message?: string;
}

export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

export type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

export function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionConstructor() !== null;
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined';
}

const SWAHILI_MARKERS = new Set([
  'habari',
  'asante',
  'tafadhali',
  'karibu',
  'samahani',
  'ndiyo',
  'hapana',
  'sana',
  'lakini',
  'kwamba',
  'kuhusu',
  'mambo',
  'hujambo',
  'sijambo',
  'salama',
  'nzuri',
  'mzuri',
  'vizuri',
  'kweli',
  'sasa',
  'hii',
  'hiyo',
  'huyu',
  'wale',
  'yake',
  'yako',
  'wetu',
  'wenu',
  'kwa',
  'nina',
  'una',
  'ana',
  'tuna',
  'wana',
  'nime',
  'ume',
  'ame',
  'katika',
  'kwenye',
  'baada',
  'kabla',
  'pamoja',
  'wakati',
  'sababu',
  'elimu',
  'shule',
  'mfano',
  'hatua',
  'jibu',
  'swali',
  'ujumbe',
  'unaweza',
  'ninaweza',
  'ningependa',
  'kiswahili',
  'kiingereza',
  'tanzania',
  'rafiki',
  'maisha',
  'chakula',
  'leo',
  'kesho',
  'jana',
  'hapa',
  'kule',
  'wewe',
  'mimi',
  'yeye',
  'sisi',
  'nyinyi',
  'wao',
  'hakuna',
  'bila',
  'pia',
  'au',
  'ila',
  'bali',
  'kisha',
  'tayari',
  'pole',
  'hongera',
  'shukrani',
  'ujenzi',
  'kazi',
  'pesa',
  'nyumbani',
  'nchi',
  'watu',
  'mtoto',
  'watoto',
]);

const ENGLISH_MARKERS = new Set([
  'the',
  'is',
  'are',
  'was',
  'were',
  'have',
  'has',
  'had',
  'this',
  'that',
  'these',
  'those',
  'with',
  'from',
  'about',
  'into',
  'would',
  'could',
  'should',
  'because',
  'which',
  'there',
  'their',
  'they',
  'what',
  'when',
  'where',
  'here',
  'your',
  'you',
  'and',
  'for',
  'not',
  'but',
  'can',
  'will',
  'also',
  'more',
  'very',
  'please',
  'hello',
  'thanks',
  'thank',
  'answer',
  'question',
  'example',
  'step',
  'steps',
  'explain',
  'help',
]);

/**
 * Determines the BCP-47 speech language (`sw-TZ` or `en-US`) for reading text aloud.
 */
export function detectSpeechLang(
  text: string,
  preference: VoiceLanguagePreference,
  chatLanguageHint?: LanguagePreference,
): 'sw-TZ' | 'en-US' {
  if (preference === 'sw-TZ' || preference === 'en-US') {
    return preference;
  }

  const tokens = text
    .toLowerCase()
    .replace(/[^a-z\s'-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);

  let swScore = 0;
  let enScore = 0;
  for (const token of tokens) {
    if (SWAHILI_MARKERS.has(token)) swScore += 1;
    if (ENGLISH_MARKERS.has(token)) enScore += 1;
  }

  if (swScore > enScore && swScore >= 1) return 'sw-TZ';
  if (enScore > swScore) return 'en-US';
  if (chatLanguageHint === 'sw') return 'sw-TZ';
  return 'en-US';
}

/**
 * Resolves the BCP-47 recognition language for microphone input.
 */
export function resolveRecognitionLang(
  voicePreference: VoiceLanguagePreference,
  chatLanguage: LanguagePreference,
): 'sw-TZ' | 'en-US' {
  if (voicePreference === 'sw-TZ' || voicePreference === 'en-US') {
    return voicePreference;
  }
  return chatLanguage === 'sw' ? 'sw-TZ' : 'en-US';
}

/**
 * Strips Markdown formatting and URLs so spoken responses sound natural.
 */
export function stripMarkdownForSpeech(markdown: string): string {
  return markdown
    // Remove fenced code blocks completely and replace with a short spoken hint
    .replace(/```[\s\S]*?```/g, ' Code block omitted. ')
    // Inline code backticks
    .replace(/`([^`]+)`/g, '$1')
    // Markdown links [label](url) -> label
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '$1')
    // Bare URLs
    .replace(/https?:\/\/\S+/g, '')
    // Images ![alt](url) -> alt
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    // Headings & blockquotes
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    // Bold / italic / strikethrough markers
    .replace(/(\*\*|__|\*|_|~~)/g, '')
    // List bullets & table separators
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/\|/g, ', ')
    .replace(/^\s*[-:]{3,}\s*$/gm, '')
    // Collapse excess whitespace
    .replace(/\s+/g, ' ')
    .trim();
}

export interface PickedVoiceResult {
  voice: SpeechSynthesisVoice | null;
  exactLangMatch: boolean;
  swahiliAvailable: boolean;
  englishAvailable: boolean;
}

/**
 * Selects the best installed device voice for the target language (`sw-TZ` or `en-US`).
 */
export function pickBestVoice(
  voices: SpeechSynthesisVoice[],
  targetLang: 'sw-TZ' | 'en-US',
): PickedVoiceResult {
  const swVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('sw'));
  const enVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));

  let chosen: SpeechSynthesisVoice | null = null;
  let exactLangMatch = false;

  if (targetLang === 'sw-TZ') {
    chosen =
      swVoices.find((v) => v.lang.toLowerCase() === 'sw-tz') ||
      swVoices.find((v) => v.lang.toLowerCase() === 'sw-ke') ||
      swVoices[0] ||
      null;
    exactLangMatch = chosen !== null;
    if (!chosen) {
      chosen =
        enVoices.find((v) => v.lang.toLowerCase() === 'en-us') ||
        enVoices[0] ||
        voices[0] ||
        null;
    }
  } else {
    chosen =
      enVoices.find((v) => v.lang.toLowerCase() === 'en-us') ||
      enVoices.find((v) => v.lang.toLowerCase().startsWith('en-')) ||
      voices[0] ||
      null;
    exactLangMatch = Boolean(chosen && chosen.lang.toLowerCase().startsWith('en'));
  }

  return {
    voice: chosen,
    exactLangMatch,
    swahiliAvailable: swVoices.length > 0,
    englishAvailable: enVoices.length > 0,
  };
}

/**
 * Maps Web Speech API recognition error codes into clear, helpful messages.
 */
export function formatRecognitionError(errorCode: string): string {
  switch (errorCode) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Microphone permission was denied. Allow microphone access in your browser or Android site settings to use voice input. You can keep typing normally.';
    case 'no-speech':
      return 'No speech was detected. Tap the microphone and speak clearly closer to your device.';
    case 'audio-capture':
      return 'No microphone was found or it is being used by another app. Check your device microphone and try again.';
    case 'network':
      return 'Voice recognition needs an active internet connection on this device. Please check your connection or type your message.';
    case 'language-not-supported':
      return 'The selected voice input language is not supported by this browser. Try switching between English and Kiswahili in Voice Settings.';
    case 'aborted':
      return '';
    default:
      return `Voice input stopped unexpectedly (${errorCode || 'unknown error'}). You can try again or type your message normally.`;
  }
}
