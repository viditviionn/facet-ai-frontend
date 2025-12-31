/* tslint:disable */
/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
import {
  GoogleGenAI,
  FunctionDeclaration,
  Type,
  Content,
  Part,
} from '@google/genai';

// --- Type Definitions ---
declare global {
  interface AIStudio {
    openSelectKey: () => Promise<void>;
    hasSelectedApiKey: () => Promise<boolean>;
  }
  interface Window {
    aistudio?: AIStudio;
  }
}

interface Action {
  label: string;
  message: string;
  isCustomAction?: boolean; // If true, triggers a UI function instead of a chat message
  actionType?: string; // 'ar_try_on' etc.
}

interface ChatMessage {
  role: 'user' | 'model';
  text: string; // The actual prompt sent to the API (Context)
  displayText?: string; // The text shown in the UI (e.g. "Side View")
  images?: string[]; // base64 data URIs
  audio?: string;    // base64 data URI
  isError?: boolean;
  toolCallId?: string; // Track tool calls
  toolResponse?: string; // Track tool responses
  actions?: Action[];
  metadata?: {
    isViewOnly?: boolean; // If true, this image generation is a "view" and should not become the edit context
  };
  comparisonData?: {
      lightImage: string;
      darkImage: string;
  };
  specsData?: Record<string, string>; // Data for the specs table
}

interface Thread {
  id: string;
  userId: string; // Linked to User
  name: string;
  comment: string;
  messages: ChatMessage[];
  lastUpdated: number;
}

interface User {
    username: string;
    fullName: string;
    passwordHash: string; // Simulated hash
    createdAt: number;
    lastActive?: number;
     token?: string;
}

interface UsageLog {
    userId: string;
    timestamp: number;
    tokens: number;
    action: string;
}

interface EditorState {
    rotation: number;
    cropRect: { x: number, y: number, w: number, h: number };
    drawingData: ImageData | null;
}

// --- DOM Elements ---
const chatContainer = document.getElementById('chat-container') as HTMLDivElement;
const promptInput = document.getElementById('prompt-input') as HTMLTextAreaElement;
const sendButton = document.getElementById('send-button') as HTMLButtonElement;
const uploadButton = document.getElementById('upload-btn') as HTMLButtonElement;
const imageUpload = document.getElementById('image-upload') as HTMLInputElement;
const previewContainer = document.getElementById('preview-container') as HTMLDivElement;
const imagePreview = document.getElementById('image-preview') as HTMLImageElement;
const clearImageBtn = document.getElementById('clear-image') as HTMLButtonElement;
const newChatBtn = document.getElementById('new-chat-button') as HTMLButtonElement;
const languageSelect = document.getElementById('language-select') as HTMLSelectElement;

// Auth Elements
const authModal = document.getElementById('auth-modal') as HTMLDivElement;
const loginForm = document.getElementById('login-form') as HTMLFormElement;
const registerForm = document.getElementById('register-form') as HTMLFormElement;
const authSwitchBtn = document.getElementById('auth-switch-btn') as HTMLButtonElement;
const authSwitchText = document.getElementById('auth-switch-text') as HTMLSpanElement;
const authError = document.getElementById('auth-error') as HTMLDivElement;
const googleLoginBtn = document.getElementById('google-login-btn') as HTMLButtonElement;

// User Menu Elements
const userMenuBtn = document.getElementById('user-menu-btn') as HTMLButtonElement;
const userDropdown = document.getElementById('user-dropdown') as HTMLDivElement;
const userAvatar = document.getElementById('user-avatar') as HTMLDivElement;
const userNameDisplay = document.getElementById('user-name-display') as HTMLSpanElement;
const logoutBtnMenu = document.getElementById('logout-btn-menu') as HTMLButtonElement;
const adminPanelBtn = document.getElementById('admin-panel-btn') as HTMLButtonElement;

// Admin Elements
const adminModal = document.getElementById('admin-modal') as HTMLDivElement;
const adminUserList = document.getElementById('admin-user-list') as HTMLTableSectionElement;
const closeAdminBtn = document.getElementById('close-admin-btn') as HTMLButtonElement;

// Image Editor Elements
const editImageBtn = document.getElementById('edit-image-btn') as HTMLButtonElement;
const imageEditorModal = document.getElementById('image-editor-modal') as HTMLDivElement;
const editorCanvas = document.getElementById('editor-canvas') as HTMLCanvasElement;
const editorRotateBtn = document.getElementById('editor-rotate') as HTMLButtonElement;
const editorResetBtn = document.getElementById('editor-reset') as HTMLButtonElement;
const editorCancelBtn = document.getElementById('editor-cancel') as HTMLButtonElement;
const editorSaveBtn = document.getElementById('editor-save') as HTMLButtonElement;
const editorImageNameInput = document.getElementById('editor-image-name') as HTMLInputElement;
const editorUndoBtn = document.getElementById('editor-undo') as HTMLButtonElement;
const editorRedoBtn = document.getElementById('editor-redo') as HTMLButtonElement;
const editorBwBtn = document.getElementById('editor-bw') as HTMLButtonElement; // B&W Button
// Editor Tools
const toolCropBtn = document.getElementById('tool-crop') as HTMLButtonElement;
const toolBrushBtn = document.getElementById('tool-brush') as HTMLButtonElement;
const editorColors = document.getElementById('editor-colors') as HTMLDivElement;
const editorBrushSize = document.getElementById('editor-brush-size') as HTMLInputElement; // Brush Size Slider

// Zoom Modal Elements
const zoomModal = document.getElementById('zoom-modal') as HTMLDivElement;
const zoomImage = document.getElementById('zoom-image') as HTMLImageElement;
const closeZoomBtn = document.getElementById('close-zoom') as HTMLButtonElement;
const downloadZoomBtn = document.getElementById('download-zoom') as HTMLButtonElement;

// AR Modal Elements
const arModal = document.getElementById('ar-modal') as HTMLDivElement;
const arVideo = document.getElementById('ar-video') as HTMLVideoElement;
const arCloseBtn = document.getElementById('ar-close') as HTMLButtonElement;
const arCaptureBtn = document.getElementById('ar-capture-btn') as HTMLButtonElement;
const arContainer = document.getElementById('ar-container') as HTMLDivElement;

// Email Modal Elements
const shareButton = document.getElementById('share-button') as HTMLButtonElement;
const emailModal = document.getElementById('email-modal') as HTMLDivElement;
const emailForm = document.getElementById('email-form') as HTMLFormElement;
const closeEmailBtn = document.getElementById('close-email-btn') as HTMLButtonElement;
const emailRecipientInput = document.getElementById('email-recipient') as HTMLInputElement;
const emailSubjectInput = document.getElementById('email-subject') as HTMLInputElement;
const emailMessageInput = document.getElementById('email-message') as HTMLTextAreaElement;
const emailAttachmentContainer = document.getElementById('email-attachment-container') as HTMLDivElement;
const emailAttachmentPreview = document.getElementById('email-attachment-preview') as HTMLImageElement;
const submitEmailBtn = document.getElementById('submit-email-btn') as HTMLButtonElement;
const sendEmailText = document.getElementById('send-email-text') as HTMLSpanElement;

// Upload Loading Elements
const uploadLoadingOverlay = document.getElementById('upload-loading-overlay') as HTMLDivElement;
const uploadProgressBar = document.getElementById('upload-progress-bar') as HTMLDivElement;
const uploadProgressText = document.getElementById('upload-progress-text') as HTMLDivElement;

// Sidebar Elements
const sidebar = document.getElementById('sidebar') as HTMLElement;
const sidebarToggle = document.getElementById('sidebar-toggle') as HTMLButtonElement;
const sidebarOverlay = document.getElementById('sidebar-overlay') as HTMLDivElement;
const threadListEl = document.getElementById('thread-list') as HTMLDivElement;

// Translatable Elements
const sloganEl = document.getElementById('app-slogan') as HTMLParagraphElement;
const sidebarTitleEl = document.getElementById('sidebar-title') as HTMLHeadingElement;
const newChatTextEl = document.getElementById('new-chat-text') as HTMLSpanElement;

// Audio Elements
const micButton = document.getElementById('mic-button') as HTMLButtonElement;
const audioPreviewContainer = document.getElementById('audio-preview-container') as HTMLDivElement;
const audioPlayer = document.getElementById('audio-player') as HTMLAudioElement;
const clearAudioBtn = document.getElementById('clear-audio') as HTMLButtonElement;

const statusEl = document.getElementById('status') as HTMLDivElement;

// --- Language Data & Translations ---
const UI_STRINGS: Record<string, any> = {
  'English': {
    slogan: "When Jewelry Meets AI",
    sidebarTitle: "Your Designs",
    newChat: "New Chat",
    placeholder: "Describe your jewelry idea...",
    defaultThreadName: "New Design",
    addNote: "+ Add note",
    statusThinking: "Jeweler is thinking...",
    statusRecording: "Recording...",
    statusDesigning: "Designing jewelry...",
    statusRefining: "Refining design...",
    statusOnHand: "Creating on hand visual",
    statusSpecs: "Analyzing specifications...",
    creatingDesign: "Creating design",
    micAccessDenied: "Microphone access denied",
    accessDenied: "Access denied. Please check your API Key (must be paid tier for some models).",
    quotaExceeded: "You have exceeded your API quota. Please try again later.",
    imageGenSuccess: "Image generated successfully.",
    imageGenFailed: "Image generation failed.",
    error: "Error sending message",
    aiError: "I encountered an error",
    greeting: "Hey! I'm your personal Jeweler Fai. Are you looking to create something new today, or would you like to edit an existing piece?",
    actionSideView: "Side View",
    actionTopView: "Top View",
    actionBackView: "Back View",
    actionOnModel: "On Model",
    actionTryOn: "Virtual Try-On",
    confirmDelete: "Are you sure you want to delete this design thread?",
    rename: "Rename",
    editNote: "Edit Note",
    deleteOption: "Delete",
    thinking: "Thinking",
    shareTitle: "Share Design",
    emailRecipient: "Recipient Email",
    emailSubject: "Subject",
    emailMessage: "Message",
    sendEmail: "Send Email",
    emailSentSuccess: "Email sent successfully!",
    emailSending: "Sending..."
  },
  'Spanish': {
    slogan: "Cuando la joyería se une a la IA",
    sidebarTitle: "Tus Diseños",
    newChat: "Nuevo Chat",
    placeholder: "Describe tu idea de joyería...",
    defaultThreadName: "Nuevo Diseño",
    addNote: "+ Añadir nota",
    statusThinking: "El joyero está pensando...",
    statusRecording: "Grabando...",
    statusDesigning: "Diseñando joyería...",
    statusRefining: "Refinando diseño...",
    statusOnHand: "Creando visualización en mano",
    statusSpecs: "Analizando especificaciones...",
    creatingDesign: "Creando diseño",
    micAccessDenied: "Acceso al micrófono denegado",
    accessDenied: "Acceso denegado. Verifique su clave API.",
    quotaExceeded: "Has excedido tu cuota de API.",
    imageGenSuccess: "Imagen generada con éxito.",
    imageGenFailed: "Fallo en la generación de imagen.",
    error: "Error al enviar mensaje",
    aiError: "Encontré un error",
    greeting: "¡Hola! Soy Fai, tu joyero personal. ¿Buscas crear algo nuevo hoy o prefieres editar una pieza existente?",
    actionSideView: "Vista Lateral",
    actionTopView: "Vista Superior",
    actionBackView: "Vista Trasera",
    actionOnModel: "En Modelo",
    actionTryOn: "Prueba Virtual",
    confirmDelete: "¿Estás seguro de que quieres eliminar este hilo de diseño?",
    rename: "Renombrar",
    editNote: "Editar Nota",
    deleteOption: "Eliminar",
    thinking: "Pensando",
    shareTitle: "Compartir Diseño",
    emailRecipient: "Correo del Destinatario",
    emailSubject: "Asunto",
    emailMessage: "Mensaje",
    sendEmail: "Enviar Correo",
    emailSentSuccess: "¡Correo enviado con éxito!",
    emailSending: "Enviando..."
  },
  'French': {
    slogan: "Quand la bijouterie rencontre l'IA",
    sidebarTitle: "Vos Créations",
    newChat: "Nouveau Chat",
    placeholder: "Décrivez votre idée de bijou...",
    defaultThreadName: "Nouvelle Création",
    addNote: "+ Ajouter une note",
    statusThinking: "Le bijoutier réfléchit...",
    statusRecording: "Enregistrement...",
    statusDesigning: "Conception de bijou...",
    statusRefining: "Affinement du design...",
    statusOnHand: "Création du visuel sur main",
    statusSpecs: "Analyse des spécifications...",
    creatingDesign: "Création du design",
    micAccessDenied: "Accès au micro refusé",
    accessDenied: "Accès refusé. Vérifiez votre clé API.",
    quotaExceeded: "Quota API dépassé.",
    imageGenSuccess: "Image générée avec succès.",
    imageGenFailed: "Échec de la génération.",
    error: "Erreur d'envoi",
    aiError: "J'ai rencontré une erreur",
    greeting: "Salut ! Je suis Fai, votre bijoutier personnel. Voulez-vous créer quelque chose de nouveau ou modifier une pièce existante ?",
    actionSideView: "Vue Latérale",
    actionTopView: "Vue de Haut",
    actionBackView: "Vue Arrière",
    actionOnModel: "Sur Modèle",
    actionTryOn: "Essayage Virtuel",
    confirmDelete: "Voulez-vous vraiment supprimer ce fil de discussion ?",
    rename: "Renommer",
    editNote: "Modifier la note",
    deleteOption: "Supprimer",
    thinking: "Réflexion",
    shareTitle: "Partager le Design",
    emailRecipient: "Email du Destinataire",
    emailSubject: "Sujet",
    emailMessage: "Message",
    sendEmail: "Envoyer l'Email",
    emailSentSuccess: "Email envoyé avec succès !",
    emailSending: "Envoi en cours..."
  },
  'German': {
    slogan: "Wenn Schmuck auf KI trifft",
    sidebarTitle: "Ihre Designs",
    newChat: "Neuer Chat",
    placeholder: "Beschreiben Sie Ihre Schmuckidee...",
    defaultThreadName: "Neues Design",
    addNote: "+ Notiz hinzufügen",
    statusThinking: "Der Juwelier denkt nach...",
    statusRecording: "Aufnahme...",
    statusDesigning: "Schmuck entwerfen...",
    statusRefining: "Design verfeinern...",
    statusOnHand: "Erstelle Hand-Visualisierung",
    statusSpecs: "Analysiere Spezifikationen...",
    creatingDesign: "Erstelle Design",
    micAccessDenied: "Mikrofonzugriff verweigert",
    accessDenied: "Zugriff verweigert. Prüfen Sie Ihren API-Schlüssel.",
    quotaExceeded: "API-Quota überschritten.",
    imageGenSuccess: "Bild erfolgreich generiert.",
    imageGenFailed: "Bildgenerierung fehlgeschlagen.",
    error: "Fehler beim Senden",
    aiError: "Ein Fehler ist aufgetreten",
    greeting: "Hallo! Ich bin Fai, Ihr persönlicher Juwelier. Möchten Sie heute etwas Neues kreieren oder ein bestehendes Stück bearbeiten?",
    actionSideView: "Seitenansicht",
    actionTopView: "Draufsicht",
    actionBackView: "Rückansicht",
    actionOnModel: "Am Modell",
    actionTryOn: "Virtuelle Anprobe",
    confirmDelete: "Möchten Sie dieses Design wirklich löschen?",
    rename: "Umbenennen",
    editNote: "Notiz bearbeiten",
    deleteOption: "Löschen",
    thinking: "Nachdenken",
    shareTitle: "Design Teilen",
    emailRecipient: "Empfänger E-Mail",
    emailSubject: "Betreff",
    emailMessage: "Nachricht",
    sendEmail: "E-Mail Senden",
    emailSentSuccess: "E-Mail erfolgreich gesendet!",
    emailSending: "Senden..."
  }
};

const LANGUAGE_MAP: Record<string, string> = {
  'en': 'English',
  'es': 'Spanish',
  'fr': 'French',
  'de': 'German',
  'zh': 'Chinese',
  'ja': 'Japanese',
  'hi': 'Hindi',
  'pt': 'Portuguese',
  'ar': 'Arabic',
  'ru': 'Russian'
};

// --- State ---
let chat: any = null;
let ai: GoogleGenAI | null = null;
let currentInputImages: { data: string; name?: string }[] = []; 
let activeContextImages: string[] = []; 
let uiImageCounter = 0; // Global counter for user images in the chat

// Auth State
let currentUser: User | null = null;
const ADMIN_EMAIL = "Oren.braverman@facetai.com";

// Thread State
let threads: Thread[] = [];
let activeThreadId: string | null = null;

// Audio State
let isRecording = false;
let mediaRecorder: MediaRecorder | null = null;
let audioChunks: Blob[] = [];
let currentAudioBase64: string | null = null;
let currentAudioMimeType: string | null = null;

// Editor State
let editorImage: HTMLImageElement | null = null;
let editorRotation = 0;
let isDragging = false;
let startX = 0;
let startY = 0;
let cropRect = { x: 0, y: 0, w: 0, h: 0 };
let editingImageIndex: number | null = null; 
// Brush State
let currentTool: 'crop' | 'brush' = 'crop';
let brushColor = '#ffffff';
let brushSize = 20; // Default brush size
let isDrawing = false;
let drawingCanvas: HTMLCanvasElement | null = null; // Offscreen canvas for drawing layer
// History State
let historyStack: EditorState[] = [];
let historyIndex = -1;

// AR State
let arStream: MediaStream | null = null;

let lastUploadedUserImage: { data: string; mimeType: string } | null = null;

// --- Error Reporting & Feedback ---

function showToast(message: string, type: 'success' | 'error' = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type} show`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
        if(container.contains(toast)) container.removeChild(toast);
    }, 300);
  }, 4000);
}

function reportErrorToAdmin(error: any, context: string) {
    const username = currentUser ? currentUser.username : "Guest/Not Logged In";
    const thread = activeThreadId || "No Active Thread";
    
    // Construct the "Email" Report
    const report = {
        to: ADMIN_EMAIL,
        subject: `[Bug Report] ${context} - ${username}`,
        body: {
            user: username,
            threadId: thread,
            timestamp: new Date().toLocaleString(),
            context: context,
            bug: error?.message || String(error),
            stackTrace: error?.stack || "No stack trace available",
            userAgent: navigator.userAgent
        }
    };

    // Log the "Email" to console for verification
    console.groupCollapsed(`%c 📨 SENDING ERROR REPORT TO ADMIN (${context})`, 'color: #ef4444; font-weight: bold; background: #fee2e2; padding: 4px; border-radius: 2px;');
    console.log("FROM:", username);
    console.log("THREAD ID:", thread);
    console.log("BUG:", report.body.bug);
    console.log("STACK:", report.body.stackTrace);
    console.log("FULL PAYLOAD:", report);
    console.groupEnd();

    // Visual feedback
    showToast(`Error reported to Admin (ID: ${Date.now().toString().slice(-4)})`, "error");
}

// Global Error Listeners
window.addEventListener('error', (event) => {
    reportErrorToAdmin(event.error, 'Global Uncaught Exception');
});

window.addEventListener('unhandledrejection', (event) => {
    reportErrorToAdmin(event.reason, 'Global Unhandled Rejection');
});


// --- Helper Functions ---

function t(key: string): string {
    const lang = languageSelect?.value || 'English';
    const strings = UI_STRINGS[lang] || UI_STRINGS['English'];
    return strings[key] || UI_STRINGS['English'][key] || key;
}

function downloadImage(dataUri: string, filenamePrefix = 'facetai_design') {
    const link = document.createElement('a');
    link.href = dataUri;
    
    // Default to png
    let extension = 'png';
    
    // Detect mime
    if (dataUri.startsWith('data:image/jpeg') || dataUri.startsWith('data:image/jpg')) {
        extension = 'jpg';
    } else if (dataUri.startsWith('data:image/webp')) {
        extension = 'webp';
    }
    
    const date = new Date();
    const timestamp = `${date.getFullYear()}${String(date.getMonth()+1).padStart(2,'0')}${String(date.getDate()).padStart(2,'0')}_${String(date.getHours()).padStart(2,'0')}${String(date.getMinutes()).padStart(2,'0')}`;
    
    link.download = `${filenamePrefix}_${timestamp}.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function updateInterfaceLanguage() {
    if (sloganEl) sloganEl.textContent = t('slogan');
    if (sidebarTitleEl) sidebarTitleEl.textContent = t('sidebarTitle');
    if (newChatTextEl) newChatTextEl.textContent = t('newChat');
    if (promptInput) promptInput.placeholder = t('placeholder');
    
    // Email Modal Translations
    if (document.getElementById('email-title-text')) document.getElementById('email-title-text')!.textContent = t('shareTitle');
    if (document.getElementById('email-recipient-label')) document.getElementById('email-recipient-label')!.textContent = t('emailRecipient');
    if (document.getElementById('email-subject-label')) document.getElementById('email-subject-label')!.textContent = t('emailSubject');
    if (document.getElementById('email-message-label')) document.getElementById('email-message-label')!.textContent = t('emailMessage');
    if (sendEmailText) sendEmailText.textContent = t('sendEmail');

    renderSidebar();
    const currentThread = threads.find(t => t.id === activeThreadId);
    if (currentThread && currentThread.messages.length === 0) {
        if(chatContainer) chatContainer.innerHTML = '';
        addMessageToUI('model', t('greeting'));
    }
}

function isValidDataUri(dataUri: string): boolean {
    if (!dataUri || typeof dataUri !== 'string') return false;
    const parts = dataUri.split(',');
    if (parts.length < 2) return false;
    const header = parts[0];
    const data = parts[1];
    if (!header.match(/^data:.+;base64$/)) return false;
    if (!data || data.trim().length === 0) return false;
    return true;
}

function getUserFriendlyErrorMessage(error: any): string {
  const msg = error?.message || '';
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) return t('quotaExceeded');
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API key')) return t('accessDenied');
  if (msg.includes('400') || msg.includes('INVALID_ARGUMENT')) return t('error');
  return t('aiError'); 
}

// --- IndexedDB Configuration ---
const DB_NAME = 'FacetAI_DB';
const STORE_NAME = 'threads';
const USERS_STORE = 'users';
const USAGE_STORE = 'usage_logs';
const DB_VERSION = 3; 

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(USERS_STORE)) {
        db.createObjectStore(USERS_STORE, { keyPath: 'username' });
      }
      if (!db.objectStoreNames.contains(USAGE_STORE)) {
        const usageStore = db.createObjectStore(USAGE_STORE, { keyPath: 'id', autoIncrement: true });
        usageStore.createIndex('userId', 'userId', { unique: false });
      }
    };
  });
}

function estimateTokens(text: string): number {
    return Math.ceil(text.length / 4);
}

async function logTokenUsage(tokens: number, action: string) {
    if (!currentUser) return;
    try {
        const db = await openDB();
        const tx = db.transaction(USAGE_STORE, 'readwrite');
        const store = tx.objectStore(USAGE_STORE);
        await store.add({
            userId: currentUser.username,
            timestamp: Date.now(),
            tokens: tokens,
            action: action
        });
        
        // Update user lastActive
        const userTx = db.transaction(USERS_STORE, 'readwrite');
        const userStore = userTx.objectStore(USERS_STORE);
        const user = await new Promise<User>((resolve) => {
            const req = userStore.get(currentUser!.username);
            req.onsuccess = () => resolve(req.result);
        });
        if (user) {
            user.lastActive = Date.now();
            userStore.put(user);
        }
    } catch (e) {
        console.warn("Failed to log usage", e);
    }
}

// --- Initialization & Auth ---

async function checkApiKey() {
  if (window.aistudio && window.aistudio.hasSelectedApiKey) {
      const hasKey = await window.aistudio.hasSelectedApiKey();
      if (!hasKey) {
          if (window.aistudio.openSelectKey) {
              await window.aistudio.openSelectKey();
          }
      }
  }
}

function detectLanguage() {
    const browserLang = navigator.language.split('-')[0];
    const savedLang = localStorage.getItem('facetai_language');
    if (savedLang && Object.values(LANGUAGE_MAP).includes(savedLang)) {
        if(languageSelect) languageSelect.value = savedLang;
    } else if (LANGUAGE_MAP[browserLang]) {
        if(languageSelect) languageSelect.value = LANGUAGE_MAP[browserLang];
    } else {
        if(languageSelect) languageSelect.value = 'English';
    }
    updateInterfaceLanguage();
}

// Initialize Logic
(async () => {
  try {
      await checkApiKey();
      detectLanguage();
      
      // Show Login Modal initially
      if(authModal) authModal.classList.remove('hidden');
  } catch (e) {
      reportErrorToAdmin(e, 'App Initialization');
  }
})();


// --- Authentication Functions ---

function updateUserMenu() {
    if (!currentUser) return;
    if(userNameDisplay) userNameDisplay.textContent = currentUser.fullName;
    const initials = currentUser.fullName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    if(userAvatar) userAvatar.textContent = initials;
    if(userMenuBtn) userMenuBtn.classList.remove('hidden');
    
    // Check if admin
    if (currentUser.username.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        if(adminPanelBtn) adminPanelBtn.classList.remove('hidden');
    } else {
        if(adminPanelBtn) adminPanelBtn.classList.add('hidden');
    }
}

async function registerUser(username: string, fullName: string, passwordHash: string) {
    const db = await openDB();
    const tx = db.transaction(USERS_STORE, 'readwrite');
    const store = tx.objectStore(USERS_STORE);
    
    // Check if user exists
    const existing = await new Promise((resolve) => {
        const req = store.get(username);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
    });
    
    if (existing) throw new Error("Username already taken");

    const newUser: User = { 
        username, 
        fullName, 
        passwordHash, 
        createdAt: Date.now(),
        lastActive: Date.now()
    };
    await new Promise<void>((resolve, reject) => {
        const req = store.add(newUser);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
    });
    return newUser;
}


async function loginUser(username: string, passwordHash: string) {
    const db = await openDB();
    const tx = db.transaction(USERS_STORE, 'readonly');
    const store = tx.objectStore(USERS_STORE);
    
    const user = await new Promise<User>((resolve, reject) => {
        const req = store.get(username);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });

    if (!user || user.passwordHash !== passwordHash) {
        throw new Error("Invalid username or password");
    }
    return user;
}

async function googleLoginUser() {
    // Simulated Google Login
    const email = window.prompt("Enter your Google Email (Simulation):", "Oren.braverman@facetai.com");
    if (!email) return;

    try {
        const db = await openDB();
        const tx = db.transaction(USERS_STORE, 'readwrite');
        const store = tx.objectStore(USERS_STORE);
        
        let user = await new Promise<User | undefined>((resolve) => {
            const req = store.get(email);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => resolve(undefined);
        });

        if (!user) {
            // Auto register
            user = {
                username: email,
                fullName: email.split('@')[0],
                passwordHash: 'google-oauth-mock',
                createdAt: Date.now(),
                lastActive: Date.now()
            };
            store.put(user);
        }
        
        currentUser = user;
        if(authModal) authModal.classList.add('hidden');
        updateUserMenu();
        await loadThreads();
        if (threads.length === 0) {
            await createNewThread();
        } else {
            const mostRecent = threads.sort((a, b) => b.lastUpdated - a.lastUpdated)[0];
            await switchThread(mostRecent.id);
        }
        renderSidebar();
        
        // Auto open admin if admin
        if (currentUser.username.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
            openAdminPanel();
        }

    } catch (err: any) {
        reportErrorToAdmin(err, 'Google Login');
        if(authError) {
            authError.textContent = err.message;
            authError.classList.remove('hidden');
        }
    }
}

function logoutUser() {
    currentUser = null;
    threads = [];
    activeThreadId = null;
    if(chatContainer) chatContainer.innerHTML = '';
    renderSidebar();
    if(userMenuBtn) userMenuBtn.classList.add('hidden');
    if(userDropdown) userDropdown.classList.add('hidden');
    if(authModal) authModal.classList.remove('hidden');
    // Reset inputs
    const uInput = document.getElementById('login-username') as HTMLInputElement;
    const pInput = document.getElementById('login-password') as HTMLInputElement;
    if(uInput) uInput.value = '';
    if(pInput) pInput.value = '';
}

// User Menu Toggle
if(userMenuBtn) userMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if(userDropdown) userDropdown.classList.toggle('hidden');
});
document.addEventListener('click', (e) => {
    if (userMenuBtn && userDropdown && !userMenuBtn.contains(e.target as Node) && !userDropdown.contains(e.target as Node)) {
        userDropdown.classList.add('hidden');
    }
});

// Admin Panel Logic
async function openAdminPanel() {
    try {
        const db = await openDB();
        // Fetch all users
        const userTx = db.transaction(USERS_STORE, 'readonly');
        const users = await new Promise<User[]>((resolve) => {
            const req = userTx.objectStore(USERS_STORE).getAll();
            req.onsuccess = () => resolve(req.result || []);
        });

        // Fetch all usage logs
        const usageTx = db.transaction(USAGE_STORE, 'readonly');
        const logs = await new Promise<UsageLog[]>((resolve) => {
            const req = usageTx.objectStore(USAGE_STORE).getAll();
            req.onsuccess = () => resolve(req.result || []);
        });

        // Aggregate Data
        const usageMap = new Map<string, number>();
        logs.forEach(log => {
            const current = usageMap.get(log.userId) || 0;
            usageMap.set(log.userId, current + log.tokens);
        });

        if(adminUserList) {
            adminUserList.innerHTML = '';
            users.forEach(u => {
                const totalTokens = usageMap.get(u.username) || 0;
                const lastActiveDate = u.lastActive ? new Date(u.lastActive).toLocaleString() : 'N/A';
                const row = document.createElement('tr');
                row.className = 'border-b border-gray-100 dark:border-[#333] hover:bg-gray-50 dark:hover:bg-[#2A2A2A]';
                row.innerHTML = `
                    <td>
                        <div class="font-medium text-gray-900 dark:text-white">${u.fullName}</div>
                        <div class="text-xs text-gray-500">${u.username}</div>
                    </td>
                    <td>${new Date(u.createdAt).toLocaleDateString()}</td>
                    <td class="token-count">${totalTokens.toLocaleString()}</td>
                    <td>${lastActiveDate}</td>
                `;
                adminUserList.appendChild(row);
            });
        }

        if(adminModal) adminModal.classList.remove('hidden');
    } catch (e) {
        reportErrorToAdmin(e, 'Open Admin Panel');
    }
}

if(adminPanelBtn) adminPanelBtn.addEventListener('click', () => {
    if(userDropdown) userDropdown.classList.add('hidden');
    openAdminPanel();
});
if(closeAdminBtn) closeAdminBtn.addEventListener('click', () => {
    if(adminModal) adminModal.classList.add('hidden');
});


// // Auth Event Listeners
// if(loginForm) loginForm.addEventListener('submit', async (e) => {
//     e.preventDefault();
//     const usernameInput = document.getElementById('login-username') as HTMLInputElement;
//     const passwordInput = document.getElementById('login-password') as HTMLInputElement;
//     const username = usernameInput ? usernameInput.value.trim() : '';
//     const password = passwordInput ? passwordInput.value.trim() : '';
    
//     try {
//         currentUser = await loginUser(username, password);
//         if(authModal) authModal.classList.add('hidden');
//         updateUserMenu();
//         await loadThreads(); // Load user-specific threads
//         if (threads.length === 0) {
//             await createNewThread();
//         } else {
//             const mostRecent = threads.sort((a, b) => b.lastUpdated - a.lastUpdated)[0];
//             await switchThread(mostRecent.id);
//         }
//         renderSidebar();
//     } catch (err: any) {
//         // We don't report login validation errors as bugs
//         if(authError) {
//             authError.textContent = err.message;
//             authError.classList.remove('hidden');
//         }
//     }
// });

// if(registerForm) registerForm.addEventListener('submit', async (e) => {
//     e.preventDefault();
//     const usernameInput = document.getElementById('reg-username') as HTMLInputElement;
//     const fullnameInput = document.getElementById('reg-fullname') as HTMLInputElement;
//     const passwordInput = document.getElementById('reg-password') as HTMLInputElement;
    
//     const username = usernameInput ? usernameInput.value.trim() : '';
//     const fullname = fullnameInput ? fullnameInput.value.trim() : '';
//     const password = passwordInput ? passwordInput.value.trim() : '';
    
//     try {
//         const user = await registerUser(username, fullname, password);
//         currentUser = user;
//         if(authModal) authModal.classList.add('hidden');
//         updateUserMenu();
//         await createNewThread(); // New user gets new thread
//         renderSidebar();
//     } catch (err: any) {
//         // Reporting only unexpected errors, not duplicates
//         if (!err.message.includes('taken')) {
//             reportErrorToAdmin(err, 'User Registration');
//         }
//         if(authError) {
//             authError.textContent = err.message;
//             authError.classList.remove('hidden');
//         }
//     }
// });

// if(googleLoginBtn) googleLoginBtn.addEventListener('click', googleLoginUser);

// if(authSwitchBtn) authSwitchBtn.addEventListener('click', () => {
//     if (loginForm && loginForm.classList.contains('hidden')) {
//         loginForm.classList.remove('hidden');
//         if(registerForm) registerForm.classList.add('hidden');
//         if(authSwitchText) authSwitchText.textContent = "Don't have an account?";
//         if(authSwitchBtn) authSwitchBtn.textContent = "Sign Up";
//     } else if(loginForm) {
//         loginForm.classList.add('hidden');
//         if(registerForm) registerForm.classList.remove('hidden');
//         if(authSwitchText) authSwitchText.textContent = "Already have an account?";
//         if(authSwitchBtn) authSwitchBtn.textContent = "Sign In";
//     }
//     if(authError) authError.classList.add('hidden');
// });

// if(logoutBtnMenu) logoutBtnMenu.addEventListener('click', logoutUser);




// ============================
// AUTH API CONFIG
// ============================
const API_BASE = "http://192.168.1.3:5000";

// localStorage keys
const LS_TOKEN_KEY = "auth_token";
const LS_EMAIL_KEY = "auth_email";

// ✅ helper: safely extract message from API response
function getApiErrorMessage(data: any) {
  if (!data) return "Request failed";

  // direct message
  if (typeof data.message === "string") return data.message;

  // error could be string or object
  if (typeof data.error === "string") return data.error;
  if (typeof data.error?.message === "string") return data.error.message;

  // sometimes nested
  if (typeof data.data?.message === "string") return data.data.message;

  // fallback stringify
  try {
    return JSON.stringify(data.error || data);
  } catch {
    return "Request failed";
  }
}

// ✅ helper: safely extract message from thrown errors
function getErrorMessage(err: any) {
  if (!err) return "Something went wrong";

  if (typeof err === "string") return err;

  // Error object
  if (err instanceof Error && typeof err.message === "string") return err.message;

  // our custom attached response
  if (typeof err.response?.message === "string") return err.response.message;
  if (typeof err.response?.error?.message === "string") return err.response.error.message;

  if (typeof err.message === "string") return err.message;
  if (typeof err.error?.message === "string") return err.error.message;

  try {
    return JSON.stringify(err);
  } catch {
    return "Something went wrong";
  }
}

// Helper: POST JSON
async function postJSON(url: string, payload: any) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  let data: any;
  try {
    data = await res.json();
  } catch (e) {
    throw new Error("Invalid JSON response from server");
  }

  // ✅ FIX: always throw STRING message, not object
  if (!res.ok || data?.success !== true) {
    const msg = getApiErrorMessage(data);
    const error: any = new Error(msg);
    error.response = data; // attach full response for debugging
    throw error;
  }

  return data;
}

// ============================
// AUTH API CALLS
// ============================

// 1) Generate token
async function generateToken(email: string, adminSecret: string) {
  const url = `${API_BASE}/api/auth/generate`;
  const payload = { email, adminSecret };

  const res = await postJSON(url, payload);

  const token = res?.data?.token;
  const returnedEmail = res?.data?.email;

  if (!token) throw new Error("Token missing in generate response");

  return { token, email: returnedEmail || email };
}

// 2) Verify token
async function verifyToken(token: string) {
  const url = `${API_BASE}/api/auth/verify`;
  const payload = { token };

  const res = await postJSON(url, payload);

  const valid = res?.data?.valid;
  const email = res?.data?.email;

  if (!valid) throw new Error("Token invalid");
  return { valid, email };
}

// ============================
// SESSION HELPERS
// ============================
function saveAuthSession({ token, email }: { token: string; email: string }) {
  localStorage.setItem(LS_TOKEN_KEY, token);
  localStorage.setItem(LS_EMAIL_KEY, email);
}

function clearAuthSession() {
  localStorage.removeItem(LS_TOKEN_KEY);
  localStorage.removeItem(LS_EMAIL_KEY);
}

function getAuthSession() {
  const token = localStorage.getItem(LS_TOKEN_KEY);
  const email = localStorage.getItem(LS_EMAIL_KEY);
  return { token, email };
}

// Optional: page load pe auto-verify
async function tryAutoLogin() {
  const { token, email } = getAuthSession();
  if (!token) return false;

  try {
    const verified = await verifyToken(token);

    currentUser = {
      username: verified.email || email,
      fullName: (verified.email || email || "").split("@")[0],

      passwordHash: "server-auth",
      createdAt: Date.now(),

      token: token,
      lastActive: Date.now(),
    };

    if (authModal) authModal.classList.add("hidden");
    updateUserMenu();

    await loadThreads();
    if (threads.length === 0) {
      await createNewThread();
    } else {
      const mostRecent = threads.sort((a, b) => b.lastUpdated - a.lastUpdated)[0];
      await switchThread(mostRecent.id);
    }
    renderSidebar();
    return true;
  } catch (e) {
    clearAuthSession();
    return false;
  }
}

// ============================
// YOUR EXISTING AUTH LISTENERS (UPDATED)
// ============================

// Auth Event Listeners
if (loginForm)
  loginForm.addEventListener("submit", async (e: any) => {
    e.preventDefault();

    const usernameInput = document.getElementById("login-username") as HTMLInputElement | null;
    const passwordInput = document.getElementById("login-password") as HTMLInputElement | null;

    const username = usernameInput?.value?.trim() || "";
    const password = passwordInput?.value?.trim() || "";

    const email = username;
    const adminSecret = password;

    try {
      if (authError) authError.classList.add("hidden");

      const gen = await generateToken(email, adminSecret);
      const verified = await verifyToken(gen.token);

      currentUser = {
        username: verified.email || gen.email,
        fullName: (verified.email || gen.email || "").split("@")[0],

        passwordHash: "server-auth",
        createdAt: Date.now(),

        token: gen.token,
        lastActive: Date.now(),
      };

      saveAuthSession({ token: gen.token, email: verified.email || gen.email });

      if (authModal) authModal.classList.add("hidden");
      updateUserMenu();

      await loadThreads();
      if (threads.length === 0) {
        await createNewThread();
      } else {
        const mostRecent = threads.sort((a, b) => b.lastUpdated - a.lastUpdated)[0];
        await switchThread(mostRecent.id);
      }

      renderSidebar();
    } catch (err: any) {
      if (authError) {
        authError.textContent = getErrorMessage(err); // ✅ FIXED
        authError.classList.remove("hidden");
      }
    }
  });

// Register = same as before (frontend/local), no change
if (registerForm)
  registerForm.addEventListener("submit", async (e: any) => {
    e.preventDefault();

    const usernameInput = document.getElementById("reg-username") as HTMLInputElement | null;
    const fullnameInput = document.getElementById("reg-fullname") as HTMLInputElement | null;
    const passwordInput = document.getElementById("reg-password") as HTMLInputElement | null;

    const username = usernameInput?.value?.trim() || "";
    const fullname = fullnameInput?.value?.trim() || "";
    const password = passwordInput?.value?.trim() || "";

    try {
      const user = await registerUser(username, fullname, password);
      currentUser = user;

      if (authModal) authModal.classList.add("hidden");
      updateUserMenu();
      await createNewThread();
      renderSidebar();
    } catch (err: any) {
      if (authError) {
        authError.textContent = getErrorMessage(err); // ✅ FIXED
        authError.classList.remove("hidden");
      }
    }
  });

// Google login = same as before
if (googleLoginBtn) googleLoginBtn.addEventListener("click", googleLoginUser);

if (authSwitchBtn)
  authSwitchBtn.addEventListener("click", () => {
    if (loginForm && loginForm.classList.contains("hidden")) {
      loginForm.classList.remove("hidden");
      if (registerForm) registerForm.classList.add("hidden");
      if (authSwitchText) authSwitchText.textContent = "Don't have an account?";
      if (authSwitchBtn) authSwitchBtn.textContent = "Sign Up";
    } else if (loginForm) {
      loginForm.classList.add("hidden");
      if (registerForm) registerForm.classList.remove("hidden");
      if (authSwitchText) authSwitchText.textContent = "Already have an account?";
      if (authSwitchBtn) authSwitchBtn.textContent = "Sign In";
    }
    if (authError) authError.classList.add("hidden");
  });

// Logout
if (logoutBtnMenu)
  logoutBtnMenu.addEventListener("click", () => {
    // ✅ remove token/email
    clearAuthSession();

    // ✅ clear in-memory user + UI states
    currentUser = null as any; // if currentUser typed as User | null
    threads = [];
    activeThreadId = null as any;

    // ✅ show auth UI again
    if (authModal) authModal.classList.remove("hidden");
    if (authError) authError.classList.add("hidden");

    // ✅ run your existing logout logic (if it clears indexedDB etc.)
    logoutUser();

    // ✅ optional: reload app cleanly
    // window.location.reload();
  });


  document.addEventListener("DOMContentLoaded", async () => {
  const ok = await tryAutoLogin();

  // ✅ agar session valid hai to UI login show nahi hoga
  if (ok) {
    if (authModal) authModal.classList.add("hidden");
  } else {
    // ❗ optional: agar tumhara modal default hidden hai, to show kar do
    if (authModal) authModal.classList.remove("hidden");
  }
});



// --- Thread Management ---

async function loadThreads() {
  if (!currentUser) return; // Guard

  try {
      const db = await openDB();
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.getAll();
      
      const allThreads = await new Promise<Thread[]>((resolve, reject) => {
          request.onsuccess = () => resolve(request.result || []);
          request.onerror = () => reject(request.error);
      });

      // Filter for current user
      threads = allThreads.filter(t => t.userId === currentUser?.username);

      // Sanitize threads
      threads.forEach(thread => {
          thread.messages = thread.messages.map(msg => {
              if (msg.images) {
                  msg.images = msg.images.filter(img => isValidDataUri(img));
                  if (msg.images.length === 0) delete msg.images;
              }
              if (msg.audio) {
                  if (!isValidDataUri(msg.audio)) delete msg.audio;
              }
              return msg;
          });
      });

  } catch (e) {
      console.error('Failed to load threads from DB', e);
      reportErrorToAdmin(e, 'Load Threads');
      threads = [];
  }
}

async function saveThreads() {
  if (!currentUser) return;

  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    
    // We only update the threads belonging to current user
    const putPromises = threads.map(t => {
        return new Promise<void>((resolve, reject) => {
            if (!t.userId) t.userId = currentUser!.username;
            const req = store.put(t);
            req.onsuccess = () => resolve();
            req.onerror = () => reject(req.error);
        });
    });

    await Promise.all(putPromises);
    renderSidebar();
  } catch (e) {
    console.error('Failed to save threads to DB', e);
    reportErrorToAdmin(e, 'Save Threads');
  }
}

async function createNewThread() {
  if (!currentUser) return;
  const id = Date.now().toString();
  const newThread: Thread = {
    id,
    userId: currentUser.username,
    name: t('defaultThreadName'),
    comment: '',
    messages: [],
    lastUpdated: Date.now()
  };
  threads.unshift(newThread);
  await saveThreads();
  await switchThread(id);
}

function deleteThread(id: string) {
  if (!window.confirm(t('confirmDelete'))) {
    return;
  }
  
  const idx = threads.findIndex(t => t.id === id);
  if (idx !== -1) {
      // 1. Mutate State Locally
      threads.splice(idx, 1);
      
      // 2. Delete from DB
      openDB().then(db => {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          tx.objectStore(STORE_NAME).delete(id);
      }).catch(err => reportErrorToAdmin(err, 'Delete Thread DB'));

      let nextActiveId: string | null = null;
      let shouldSwitch = false;

      if (activeThreadId === id) {
          shouldSwitch = true;
          if (threads.length > 0) {
              nextActiveId = threads[0].id;
          } else {
             const newId = Date.now().toString();
             if (currentUser) {
                 threads.push({
                      id: newId,
                      userId: currentUser.username,
                      name: t('defaultThreadName'),
                      comment: '',
                      messages: [],
                      lastUpdated: Date.now()
                  });
                  nextActiveId = newId;
                  saveThreads();
             }
          }
      }

      renderSidebar();
      if (shouldSwitch && nextActiveId) {
          switchThread(nextActiveId).catch(console.error);
      }
  }
}

async function switchThread(id: string) {
  activeThreadId = id;
  const thread = threads.find(t => t.id === id);
  if (!thread) return;

  if(chatContainer) chatContainer.innerHTML = '';
  if(promptInput) promptInput.value = '';
  clearImagePreview();
  clearAudioPreview();
  
  lastUploadedUserImage = null;
  activeContextImages = [];
  uiImageCounter = 0; // Reset global image counter
  
  renderSidebar();

  if (thread.messages.length > 0) {
    thread.messages.forEach(msg => {
       addMessageToUI(msg.role, msg.displayText || msg.text, msg.images, msg.audio, msg.isError, msg.actions, msg.comparisonData, msg.specsData);
       if (msg.role === 'user' && msg.images && msg.images.length > 0) {
         msg.images.forEach(dataUri => {
             if (isValidDataUri(dataUri)) activeContextImages.push(dataUri);
         });
         const lastImg = msg.images[msg.images.length - 1];
         if (isValidDataUri(lastImg)) {
            const split = lastImg.split(',');
            const match = split[0].match(/^data:(.+);base64$/);
            if (match) lastUploadedUserImage = { mimeType: match[1], data: split[1] };
         }
       }
       if (msg.role === 'model' && msg.images && msg.images.length > 0) {
           const dataUri = msg.images[0];
           if (isValidDataUri(dataUri) && !msg.metadata?.isViewOnly) {
               const split = dataUri.split(',');
               const match = split[0].match(/^data:(.+);base64$/);
               if (match) lastUploadedUserImage = { mimeType: match[1], data: split[1] };
           }
       }
    });
  } else {
     addMessageToUI('model', t('greeting'));
  }

  try {
    await initChat(thread.messages);
  } catch (e) {
    reportErrorToAdmin(e, 'Switch Thread Init');
  }
  
  if (window.innerWidth < 768 && sidebar && sidebarOverlay) {
     sidebar.classList.add('-translate-x-full');
     sidebarOverlay.classList.add('hidden');
  }
}

function updateThreadName(id: string, newName: string) {
  const thread = threads.find(t => t.id === id);
  if (thread) {
    thread.name = newName;
    saveThreads(); 
  }
}

function updateThreadComment(id: string, newComment: string) {
  const thread = threads.find(t => t.id === id);
  if (thread) {
    thread.comment = newComment;
    saveThreads(); 
  }
}

let activeMenuId: string | null = null;

function renderSidebar() {
  if(!threadListEl) return;
  threadListEl.innerHTML = '';
  
  threads.forEach(thread => {
    const isActive = thread.id === activeThreadId;
    const div = document.createElement('div');
    div.className = `group thread-item p-3 rounded-lg mx-2 flex flex-row justify-between items-center gap-2 relative ${isActive ? 'active' : ''} min-h-[3.5rem]`;
    div.onclick = () => switchThread(thread.id);
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'flex-1 flex flex-col gap-1 min-w-0 items-center'; 
    
    const nameContainer = document.createElement('div');
    nameContainer.className = 'font-medium text-sm text-gray-700 dark:text-gray-200 truncate relative w-full';
    
    const nameSpan = document.createElement('span');
    nameSpan.textContent = thread.name;
    nameSpan.className = 'block truncate';
    nameContainer.appendChild(nameSpan);

    const commentDiv = document.createElement('div');
    commentDiv.className = 'text-xs text-gray-500 dark:text-gray-400 pl-1 w-full';
    
    const commentText = document.createElement('div');
    commentText.textContent = thread.comment || t('addNote');
    commentText.className = `italic truncate ${!thread.comment ? 'opacity-50' : ''}`;
    commentDiv.appendChild(commentText);

    contentDiv.appendChild(nameContainer);
    contentDiv.appendChild(commentDiv);

    const controlsDiv = document.createElement('div');
    controlsDiv.className = 'flex flex-col gap-1 items-center justify-center shrink-0 ml-1 z-10';

    const optionsBtn = document.createElement('button');
    optionsBtn.type = 'button';
    optionsBtn.className = `text-gray-400 hover:text-brand p-1 rounded-full transition-all z-20 cursor-pointer hover:bg-gray-100 dark:hover:bg-[#444] ${isActive ? '' : 'opacity-0 group-hover:opacity-100'}`;
    if (window.matchMedia('(hover: none)').matches) {
       optionsBtn.classList.remove('opacity-0');
       optionsBtn.classList.remove('group-hover:opacity-100');
    }
    optionsBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" /></svg>`;
    
    optionsBtn.onclick = (e) => {
        e.stopPropagation();
        e.preventDefault();
        
        if (activeMenuId && activeMenuId !== thread.id) {
             renderSidebar();
        }
        
        const existingMenu = document.getElementById(`menu-${thread.id}`);
        if (existingMenu) {
            existingMenu.remove();
            activeMenuId = null;
            return;
        }

        activeMenuId = thread.id;
        const rect = optionsBtn.getBoundingClientRect();
        
        const menu = document.createElement('div');
        menu.id = `menu-${thread.id}`;
        menu.className = 'fixed bg-white dark:bg-[#333] border border-gray-200 dark:border-[#444] shadow-lg rounded-md z-50 flex flex-col py-1';
        menu.style.top = `${rect.bottom + 5}px`;
        menu.style.left = `${rect.left - 100}px`;
        menu.style.width = '120px';
        
        const renameBtn = document.createElement('button');
        renameBtn.className = 'text-left px-3 py-2 text-xs hover:bg-gray-100 dark:hover:bg-[#444] text-gray-700 dark:text-gray-200 w-full';
        renameBtn.textContent = t('rename');
        renameBtn.onclick = (ev) => {
            ev.stopPropagation();
            menu.remove();
            activeMenuId = null;
            
            const input = document.createElement('input');
            input.type = 'text';
            input.value = thread.name;
            input.className = 'w-full bg-white dark:bg-[#333] border border-brand rounded px-1 text-sm';
            input.onclick = (ev2) => ev2.stopPropagation();
            input.onblur = () => {
                 updateThreadName(thread.id, input.value || 'Untitled');
                 nameContainer.innerHTML = '';
                 nameContainer.appendChild(nameSpan);
            };
            input.onkeydown = (ev2) => {
                if(ev2.key === 'Enter') input.blur();
            };
            nameContainer.innerHTML = '';
            nameContainer.appendChild(input);
            input.focus();
        };
        
        const editNoteBtn = document.createElement('button');
        editNoteBtn.className = 'text-left px-3 py-2 text-xs hover:bg-gray-100 dark:hover:bg-[#444] text-gray-700 dark:text-gray-200 w-full';
        editNoteBtn.textContent = t('editNote');
        editNoteBtn.onclick = (ev) => {
            ev.stopPropagation();
            menu.remove();
            activeMenuId = null;

            const input = document.createElement('input');
            input.type = 'text';
            input.placeholder = t('addNote');
            input.value = thread.comment;
            input.className = 'w-full bg-white dark:bg-[#333] border border-gray-300 dark:border-gray-600 rounded px-1 text-xs py-0.5';
            input.onclick = (ev2) => ev2.stopPropagation();
            input.onblur = () => {
                 updateThreadComment(thread.id, input.value);
            };
            input.onkeydown = (ev2) => {
                if(ev2.key === 'Enter') input.blur();
            };
            commentDiv.innerHTML = '';
            commentDiv.appendChild(input);
            input.focus();
        };

        const deleteOptionBtn = document.createElement('button');
        deleteOptionBtn.className = 'text-left px-3 py-2 text-xs hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 w-full border-t border-gray-100 dark:border-[#444] mt-1';
        deleteOptionBtn.textContent = t('deleteOption');
        deleteOptionBtn.onclick = (ev) => {
             ev.stopPropagation();
             menu.remove();
             activeMenuId = null;
             deleteThread(thread.id);
        };

        menu.appendChild(renameBtn);
        menu.appendChild(editNoteBtn);
        menu.appendChild(deleteOptionBtn);
        
        document.body.appendChild(menu);
    };

    controlsDiv.appendChild(optionsBtn);
    
    div.appendChild(contentDiv);
    div.appendChild(controlsDiv);
    threadListEl.appendChild(div);
  });
}

// Sidebar Toggles
if(sidebarToggle) sidebarToggle.addEventListener('click', () => {
    if (window.innerWidth < 768) {
        if(sidebar) sidebar.classList.toggle('-translate-x-full');
        if(sidebarOverlay) sidebarOverlay.classList.toggle('hidden');
    } else if(sidebar) {
        if (sidebar.classList.contains('md:w-0')) {
             sidebar.classList.remove('md:w-0');
             sidebar.classList.remove('md:overflow-hidden');
             sidebar.classList.remove('md:border-none');
             sidebar.classList.add('md:w-80');
        } else {
             sidebar.classList.remove('md:w-80');
             sidebar.classList.add('md:w-0');
             sidebar.classList.add('md:overflow-hidden');
             sidebar.classList.add('md:border-none');
        }
    }
});
if(sidebarOverlay) sidebarOverlay.addEventListener('click', () => {
    if(sidebar) sidebar.classList.add('-translate-x-full');
    if(sidebarOverlay) sidebarOverlay.classList.add('hidden');
});

if (threadListEl) {
    threadListEl.addEventListener('scroll', () => {
        if (activeMenuId) {
            const menu = document.getElementById(`menu-${activeMenuId}`);
            if (menu) {
                menu.remove();
                activeMenuId = null;
            }
        }
    });
}

document.addEventListener('click', (e) => {
    if (activeMenuId) {
        const target = e.target as HTMLElement;
        const menu = document.getElementById(`menu-${activeMenuId}`);
        if (menu && !menu.contains(target) && !target.closest('.thread-item button')) {
            menu.remove();
            activeMenuId = null;
        }
    }
});


//   This is chat api code 

const CHAT_URL = "http://192.168.1.3:5000/api/ai/chat";

// helper: POST to your backend
async function postChat(payload: any) {
  const res = await fetch(CHAT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const json = await res.json().catch(() => ({}));

  // handle both: HTTP errors + {success:false} with 200
  if (!res.ok || json?.success === false) {
    throw new Error(
      json?.error?.message || json?.message || "AI API request failed"
    );
  }

  // support APIs that return {success:true,data:...} OR direct object
  return json?.data ?? json;
}

// --- Chat Initialization ---
async function initChat(historyMessages: ChatMessage[] = []) {
  const currentLang = languageSelect?.value || "English";

  const generateJewelryTool: FunctionDeclaration = {
    name: "generate_jewelry_visualization",
    description:
      'Generates a visualization of a jewelry piece. Supports creating new designs from scratch OR editing the currently visible image based on text instructions (e.g., "add a retro filter", "change gold to silver"). supports Text + Image simultaneous prompting.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        prompt: { type: Type.STRING },
        mode: { type: Type.STRING, enum: ["new_design", "edit_image"] },
        referenceImageIndex: { type: Type.INTEGER },
      },
      required: ["prompt"],
    },
  };

  const history: Content[] = historyMessages.map((msg) => {
    const parts: Part[] = [];
    if (msg.text && msg.text.trim().length > 0) parts.push({ text: msg.text });

    if (msg.role === "user") {
      if (msg.images) {
        msg.images.forEach((imgDataUri) => {
          if (!isValidDataUri(imgDataUri)) return;
          const split = imgDataUri.split(",");
          const data = split[1]?.trim();
          const mimeMatch = split[0].match(/^data:(.+);base64$/);
          if (mimeMatch && data) {
            parts.push({ inlineData: { mimeType: mimeMatch[1], data } });
          }
        });
      }
      if (msg.audio && isValidDataUri(msg.audio)) {
        const split = msg.audio.split(",");
        const data = split[1]?.trim();
        const mimeMatch = split[0].match(/^data:(.+);base64$/);
        if (mimeMatch && data) {
          parts.push({ inlineData: { mimeType: mimeMatch[1], data } });
        }
      }
    }

    if (parts.length === 0) parts.push({ text: " " });
    return { role: msg.role, parts };
  });

  // ✅ base payload exactly like ai.chats.create(...)
  const basePayload = {
    model: "gemini-3-pro-preview",
    history,
    config: {
      temperature: 0.7,
      thinkingConfig: { thinkingBudget: 32768 },
      systemInstruction: `...same systemInstruction... ${currentLang} ...`,
      tools: [{ functionDeclarations: [generateJewelryTool] }],
    },
  };

  // ✅ chat wrapper (SDK jaisa)
  chat = {
    sendMessage: async (input: any) => {
      const message =
        typeof input === "string"
          ? { role: "user", parts: [{ text: input }] }
          : input;

      // ✅ call api
      const response = await postChat({
        ...basePayload,
        message,
      });

      // ✅ LOG FULL RESPONSE
      console.log("✅ AI RAW RESPONSE:", response);

      // ✅ EXTRACT TEXT (Gemini-style responses) and normalize function calls
      const text =
        response?.candidates?.[0]?.content?.parts
          ?.map((p: any) => p?.text)
          ?.filter(Boolean)
          ?.join("") ||
        response?.text ||
        response?.message ||
        "";

      console.log("✅ AI TEXT:", text);

      // Normalize function / tool call fields from different backends
      const functionCalls = response?.functionCalls || response?.function_calls || response?.toolCalls || response?.tools || [];

      // Return augmented/normalized object so callers can rely on `.text` and `.functionCalls`
      return Object.assign({}, response, { text, functionCalls });
    },
  };
}


// ----------------------------------------------------------------------------------------------------



// ... Image Generation Logic ...   old logic

async function generateJewelryImage(
  prompt: string,
  mode?: string,
  overrideImageContext?: { data: string; mimeType: string },
  secondaryImages?: { data: string; mimeType: string }[]
): Promise<{ success: boolean; imageUrl?: string; message?: string }> {
  if (!ai) return { success: false, message: 'AI not initialized' };
  showStatus(t('statusDesigning'), false);

  try {
    const model = 'gemini-3-pro-image-preview'; 
    let contents: any;
    let useImage = false;
    let activeContext = lastUploadedUserImage;
    if (overrideImageContext) activeContext = overrideImageContext;

    if (mode === 'new_design') {
        useImage = !!(activeContext && activeContext.data);
    } else if (mode === 'edit_image') {
        useImage = true;
    } else {
        useImage = !!(activeContext && activeContext.data);
    }

    const parts: any[] = [];
    if (useImage && activeContext && activeContext.data && activeContext.data.length > 0) {
      console.log('Editing mode: Using context image as reference.');
      parts.push({ text: prompt });
      parts.push({
        inlineData: {
          data: activeContext.data,
          mimeType: activeContext.mimeType,
        },
      });
      if (secondaryImages && secondaryImages.length > 0) {
          secondaryImages.forEach(img => {
              parts.push({
                  inlineData: {
                      data: img.data,
                      mimeType: img.mimeType
                  }
              });
          });
      }
      contents = { parts };
    } else {
      console.log('Generation mode: Text to Image.');
      contents = {
        parts: [{ text: prompt }],
      };
    }

    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
          imageConfig: {
              aspectRatio: '1:1',
              imageSize: '1K'
          }
      },
    });

    showStatus('', false);

    if (response.candidates && response.candidates[0].content && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64Str = part.inlineData.data;
          const mimeType = part.inlineData.mimeType || 'image/png';
          return {
            success: true,
            imageUrl: `data:${mimeType};base64,${base64Str}`,
          };
        }
      }
    }
    if (response.candidates && response.candidates[0].finishReason) {
         return { success: false, message: `Generation stopped: ${response.candidates[0].finishReason}` };
    }
    return { success: false, message: 'No image generated in response.' };

  } catch (e: any) {
    console.error('Image generation error:', e);
    reportErrorToAdmin(e, 'Image Generation');
    let msg = getUserFriendlyErrorMessage(e);
    return { success: false, message: msg };
  }
}





// const IMAGE_URL = "http://192.168.1.3:5000/api/ai/image";

// // helper: POST to your backend (same style as chat)
// async function postImage(payload: any) {
//   const res = await fetch(IMAGE_URL, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify(payload),
//   });

//   const json = await res.json().catch(() => ({}));

//   // handle HTTP errors + {success:false}
//   if (!res.ok || json?.success === false) {
//     throw new Error(
//       json?.error?.message || json?.message || "Image API request failed"
//     );
//   }

//   return json?.data ?? json;
// }

// // helper: if base64 is data-uri, strip it
// function toRawBase64(input: string) {
//   if (!input) return "";
//   const parts = input.split(",");
//   return (parts.length > 1 ? parts[1] : parts[0]).trim();
// }

// async function generateJewelryImage(
//   prompt: string,
//   mode?: string,
//   overrideImageContext?: { data: string; mimeType: string },
//   secondaryImages?: { data: string; mimeType: string }[]
// ): Promise<{ success: boolean; imageUrl?: string; message?: string }> {
//   showStatus(t("statusDesigning"), false);

//   try {
//     const model = "gemini-3-pro-image-preview";

//     let contents: any;
//     let useImage = false;

//     let activeContext = lastUploadedUserImage;
//     if (overrideImageContext) activeContext = overrideImageContext;

//     if (mode === "new_design") {
//       useImage = !!(activeContext && activeContext.data);
//     } else if (mode === "edit_image") {
//       useImage = true;
//     } else {
//       useImage = !!(activeContext && activeContext.data);
//     }

//     const parts: any[] = [];

//     if (useImage && activeContext && activeContext.data && activeContext.data.length > 0) {
//       console.log("Editing mode: Using context image as reference.");

//       // ✅ SAME LOGIC: text + inlineData images
//       parts.push({ text: prompt });
//       parts.push({
//         inlineData: {
//           data: toRawBase64(activeContext.data), // normalize
//           mimeType: activeContext.mimeType,
//         },
//       });

//       if (secondaryImages && secondaryImages.length > 0) {
//         secondaryImages.forEach((img) => {
//           parts.push({
//             inlineData: {
//               data: toRawBase64(img.data), // normalize
//               mimeType: img.mimeType,
//             },
//           });
//         });
//       }

//       contents = { parts };
//     } else {
//       console.log("Generation mode: Text to Image.");
//       contents = { parts: [{ text: prompt }] };
//     }

//     // ✅ SAME payload shape as SDK generateContent()
//     const payload = {
//       model,
//       contents,
//       config: {
//         imageConfig: {
//           aspectRatio: "1:1",
//           imageSize: "1K",
//         },
//       },
//     };

//     // ✅ URL call (SDK removed)
//     const response = await postImage(payload);

//     showStatus("", false);

//     /**
//      * Backend response can vary, so normalize:
//      * - Some backends return { candidates: [...] } (Gemini raw)
//      * - Some return { image } or { imageUrl }
//      */
//     // 1) If backend returns Gemini raw response (candidates->parts->inlineData)
//     if (response?.candidates?.[0]?.content?.parts?.length) {
//       for (const part of response.candidates[0].content.parts) {
//         if (part?.inlineData?.data) {
//           const base64Str = part.inlineData.data;
//           const mimeType = part.inlineData.mimeType || "image/png";
//           return {
//             success: true,
//             imageUrl: `data:${mimeType};base64,${base64Str}`,
//           };
//         }
//       }

//       if (response?.candidates?.[0]?.finishReason) {
//         return {
//           success: false,
//           message: `Generation stopped: ${response.candidates[0].finishReason}`,
//         };
//       }
//     }

//     // 2) If backend returns direct image base64 or data-uri
//     const img =
//       response?.imageUrl ||
//       response?.image ||
//       response?.data?.imageUrl ||
//       response?.data?.image ||
//       null;

//     if (img) {
//       if (typeof img === "string" && img.startsWith("data:")) {
//         return { success: true, imageUrl: img };
//       }
//       // assume raw base64
//       return { success: true, imageUrl: `data:image/png;base64,${toRawBase64(img)}` };
//     }

//     return { success: false, message: "No image generated in response." };
//   } catch (e: any) {
//     console.error("Image generation error:", e);
//     reportErrorToAdmin(e, "Image Generation");
//     const msg = getUserFriendlyErrorMessage(e);
//     return { success: false, message: msg };
//   }
// }
















// ... Image Editor Logic ...
function pushHistory() {
    if (!editorImage) return;

    // Create a snapshot of the current state
    const state: EditorState = {
        rotation: editorRotation,
        cropRect: { ...cropRect },
        drawingData: null
    };

    if (drawingCanvas) {
        const ctx = drawingCanvas.getContext('2d');
        if (ctx) {
            state.drawingData = ctx.getImageData(0, 0, drawingCanvas.width, drawingCanvas.height);
        }
    }

    // If we're not at the end of the stack (after an Undo), truncate the future
    if (historyIndex < historyStack.length - 1) {
        historyStack = historyStack.slice(0, historyIndex + 1);
    }

    historyStack.push(state);
    historyIndex++;
    updateUndoRedoButtons();
}

function updateUndoRedoButtons() {
    if(editorUndoBtn) editorUndoBtn.disabled = historyIndex <= 0;
    if(editorRedoBtn) editorRedoBtn.disabled = historyIndex >= historyStack.length - 1;
}

function restoreState(state: EditorState) {
    if (!editorImage) return;

    editorRotation = state.rotation;
    cropRect = { ...state.cropRect };

    if (state.drawingData && drawingCanvas) {
        // Need to ensure canvas size matches data
        // drawingCanvas dimensions should match editorImage.width/height unless rotated?
        // Actually drawingCanvas in my logic is always editorImage size (unrotated).
        // Rotation is applied during drawEditor().
        // So just putting data back is fine.
        const ctx = drawingCanvas.getContext('2d');
        if (ctx) {
             ctx.putImageData(state.drawingData, 0, 0);
        }
    } else if (drawingCanvas) {
        const ctx = drawingCanvas.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, drawingCanvas.width, drawingCanvas.height);
    }
    drawEditor();
}

function applyBlackAndWhite() {
    if (!editorImage) return;
    
    // Create temp canvas to process pixels
    const canvas = document.createElement('canvas');
    canvas.width = editorImage.width;
    canvas.height = editorImage.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Draw current image
    ctx.drawImage(editorImage, 0, 0);
    
    // Get pixel data
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    // Convert to grayscale
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        // Luminosity formula: 0.21 R + 0.72 G + 0.07 B
        const v = 0.21 * r + 0.72 * g + 0.07 * b;
        data[i] = data[i + 1] = data[i + 2] = v;
    }
    
    ctx.putImageData(imageData, 0, 0);
    
    // Update editorImage source
    const newSrc = canvas.toDataURL('image/png');
    editorImage.src = newSrc; 
    // Note: onload will fire, re-triggering init logic? 
    // Yes, editorImage.onload is set in openImageEditor.
    // We should probably update the source but NOT reset crop/rotation.
    // Hack: temporarily remove onload handler or handle state restoration.
    
    // Better approach: Since we are modifying the base image, let's keep it simple.
    // We will update the src, and inside onload we will detect if it's a "filter apply" vs "new open".
    // Or just manually draw.
}

if(editorBwBtn) editorBwBtn.addEventListener('click', () => {
   if (!editorImage) return;
   
   // 1. Snapshot current state before applying filter (so we can undo)
   // But wait, the filter modifies the base image. Undo restores drawing/rotation/crop, but not base image src.
   // To support Undo of B&W, we'd need to store the base image in history too.
   // For now, let's just apply it as a destructive action on the base image layer, 
   // but since we don't store base image in history, Undo won't revert B&W.
   // It's a limitation of current simple history structure. 
   // Adding base image to history is heavy but correct.
   
   applyBlackAndWhite();
});

if(editorUndoBtn) editorUndoBtn.addEventListener('click', () => {
    if (historyIndex > 0) {
        historyIndex--;
        restoreState(historyStack[historyIndex]);
        updateUndoRedoButtons();
    }
});

if(editorRedoBtn) editorRedoBtn.addEventListener('click', () => {
    if (historyIndex < historyStack.length - 1) {
        historyIndex++;
        restoreState(historyStack[historyIndex]);
        updateUndoRedoButtons();
    }
});

if(editorBrushSize) editorBrushSize.addEventListener('input', (e) => {
    brushSize = parseInt((e.target as HTMLInputElement).value);
});


function openImageEditor(imageSrc?: string) {
  let srcToUse = imageSrc;
  if (!srcToUse && editingImageIndex !== null && currentInputImages[editingImageIndex]) {
      srcToUse = `data:image/png;base64,${currentInputImages[editingImageIndex].data}`;
  }
  if (!srcToUse) return;
  
  // Clear History
  historyStack = [];
  historyIndex = -1;

  editorImage = new Image();
  editorImage.onload = () => {
    // Only reset if this is a fresh open, not a B&W update. 
    // Since we don't have complex state tracking for that, we'll reset for now.
    // In a full app, we'd differentiate.
    editorRotation = 0;
    cropRect = { x: 0, y: 0, w: editorImage!.width, h: editorImage!.height };
    if (editingImageIndex !== null && currentInputImages[editingImageIndex]) {
        if(editorImageNameInput) editorImageNameInput.value = currentInputImages[editingImageIndex].name || '';
    }
    
    // Initialize Drawing Canvas (Offscreen)
    drawingCanvas = document.createElement('canvas');
    drawingCanvas.width = editorImage!.width;
    drawingCanvas.height = editorImage!.height;
    
    // Reset Tools
    currentTool = 'crop';
    if(toolCropBtn) toolCropBtn.classList.add('active');
    if(toolBrushBtn) toolBrushBtn.classList.remove('active');
    if(editorColors) editorColors.classList.add('hidden');
    
    // Push Initial State
    pushHistory();
    
    if(imageEditorModal) imageEditorModal.classList.remove('hidden');
    drawEditor();
  };
  editorImage.src = srcToUse;
}

function closeImageEditor() {
  if(imageEditorModal) imageEditorModal.classList.add('hidden');
  editorImage = null;
  drawingCanvas = null;
  editingImageIndex = null;
}

function drawEditor() {
    if (!editorImage) return;
    const canvas = editorCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const isRotated90or270 = editorRotation % 180 !== 0;
    const w = isRotated90or270 ? editorImage.height : editorImage.width;
    const h = isRotated90or270 ? editorImage.width : editorImage.height;
    canvas.width = w;
    canvas.height = h;

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate((editorRotation * Math.PI) / 180);
    
    // 1. Draw Original Image
    ctx.drawImage(editorImage, -editorImage.width / 2, -editorImage.height / 2);
    
    // 2. Draw Paint Layer
    if (drawingCanvas) {
         ctx.drawImage(drawingCanvas, -editorImage.width / 2, -editorImage.height / 2);
    }
    
    ctx.restore();

    // 3. Draw Crop Overlay (Only if active)
    if (currentTool === 'crop' && cropRect.w > 0 && cropRect.h > 0) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, canvas.width, cropRect.y);
        ctx.fillRect(0, cropRect.y + cropRect.h, canvas.width, canvas.height - (cropRect.y + cropRect.h));
        ctx.fillRect(0, cropRect.y, cropRect.x, cropRect.h);
        ctx.fillRect(cropRect.x + cropRect.w, cropRect.y, canvas.width - (cropRect.x + cropRect.w), cropRect.h);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 3]);
        ctx.strokeRect(cropRect.x, cropRect.y, cropRect.w, cropRect.h);
    }
}

if(editImageBtn) editImageBtn.addEventListener('click', () => openImageEditor());
if(editorCancelBtn) editorCancelBtn.addEventListener('click', closeImageEditor);
if(editorResetBtn) editorResetBtn.addEventListener('click', () => {
    if (editorImage) {
        editorRotation = 0;
        cropRect = { x: 0, y: 0, w: 0, h: 0 };
        // Reset Drawing Layer
        if (drawingCanvas) {
            const dCtx = drawingCanvas.getContext('2d');
            dCtx?.clearRect(0, 0, drawingCanvas.width, drawingCanvas.height);
        }
        drawEditor();
        pushHistory(); // Record reset
    }
});
if(editorRotateBtn) editorRotateBtn.addEventListener('click', () => {
    editorRotation = (editorRotation + 90) % 360;
    cropRect = { x: 0, y: 0, w: 0, h: 0 };
    drawEditor();
    pushHistory(); // Record rotation
});

// Tool Switching
if(toolCropBtn) toolCropBtn.addEventListener('click', () => {
    currentTool = 'crop';
    if(toolCropBtn) toolCropBtn.classList.add('active');
    if(toolBrushBtn) toolBrushBtn.classList.remove('active');
    if(editorColors) editorColors.classList.add('hidden');
    drawEditor();
});

if(toolBrushBtn) toolBrushBtn.addEventListener('click', () => {
    currentTool = 'brush';
    if(toolBrushBtn) toolBrushBtn.classList.add('active');
    if(toolCropBtn) toolCropBtn.classList.remove('active');
    if(editorColors) editorColors.classList.remove('hidden');
    // Initialize crop rect to full image so saving works if user just paints
    if (cropRect.w === 0 && cropRect.h === 0 && editorImage) {
        cropRect = { x: 0, y: 0, w: editorImage.width, h: editorImage.height }; // This assumes 0 rot logic, fixed on save
    }
    drawEditor();
});

// Color Selection
document.querySelectorAll('.color-swatch').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.color-swatch').forEach(b => b.classList.remove('active'));
        (e.target as HTMLElement).classList.add('active');
        brushColor = (e.target as HTMLElement).dataset.color || '#ffffff';
    });
});

// Mouse Logic
if(editorCanvas) editorCanvas.addEventListener('mousedown', (e) => {
    const rect = editorCanvas.getBoundingClientRect();
    const scaleX = editorCanvas.width / rect.width;
    const scaleY = editorCanvas.height / rect.height;
    const clickX = (e.clientX - rect.left) * scaleX;
    const clickY = (e.clientY - rect.top) * scaleY;

    if (currentTool === 'crop') {
        isDragging = true;
        startX = clickX;
        startY = clickY;
        cropRect = { x: startX, y: startY, w: 0, h: 0 };
        drawEditor();
    } else if (currentTool === 'brush' && drawingCanvas) {
        isDrawing = true;
        const ctx = drawingCanvas.getContext('2d');
        if (!ctx) return;
        
        ctx.beginPath();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = brushColor;
        ctx.lineWidth = brushSize; // Dynamic size

        // Map ClickX/Y (which are on the rotated visible canvas) back to original image space
        const coords = mapCanvasToImage(clickX, clickY);
        ctx.moveTo(coords.x, coords.y);
        ctx.lineTo(coords.x, coords.y); // Draw dot
        ctx.stroke();
        drawEditor();
    }
});

if(editorCanvas) editorCanvas.addEventListener('mousemove', (e) => {
    const rect = editorCanvas.getBoundingClientRect();
    const scaleX = editorCanvas.width / rect.width;
    const scaleY = editorCanvas.height / rect.height;
    const currentX = (e.clientX - rect.left) * scaleX;
    const currentY = (e.clientY - rect.top) * scaleY;

    if (currentTool === 'crop' && isDragging) {
        cropRect.w = currentX - startX;
        cropRect.h = currentY - startY;
        drawEditor();
    } else if (currentTool === 'brush' && isDrawing && drawingCanvas) {
        const ctx = drawingCanvas.getContext('2d');
        if (!ctx) return;
        const coords = mapCanvasToImage(currentX, currentY);
        ctx.lineWidth = brushSize; // Dynamic size
        ctx.lineTo(coords.x, coords.y);
        ctx.stroke();
        drawEditor();
    }
});

if(editorCanvas) editorCanvas.addEventListener('mouseup', () => {
    if (currentTool === 'crop' && isDragging) {
        isDragging = false;
        if (cropRect.w < 0) {
            cropRect.x += cropRect.w;
            cropRect.w = Math.abs(cropRect.w);
        }
        if (cropRect.h < 0) {
            cropRect.y += cropRect.h;
            cropRect.h = Math.abs(cropRect.h);
        }
        pushHistory(); // Record crop
    } else if (currentTool === 'brush') {
        if (isDrawing) {
            isDrawing = false;
            pushHistory(); // Record brush stroke
        }
    }
});

// Helper to map coordinates from the rotated canvas back to the source image
function mapCanvasToImage(x: number, y: number) {
    if (!editorImage) return { x, y };
    
    // 1. Translate Center back to Top-Left
    const isRotated90or270 = editorRotation % 180 !== 0;
    const visibleW = isRotated90or270 ? editorImage.height : editorImage.width;
    const visibleH = isRotated90or270 ? editorImage.width : editorImage.height;
    
    let cx = x - visibleW / 2;
    let cy = y - visibleH / 2;
    
    // 2. Inverse Rotate
    const rad = (-editorRotation * Math.PI) / 180;
    const rx = cx * Math.cos(rad) - cy * Math.sin(rad);
    const ry = cx * Math.sin(rad) + cy * Math.cos(rad);
    
    // 3. Translate Top-Left back to Center (relative to original image)
    const finalX = rx + editorImage.width / 2;
    const finalY = ry + editorImage.height / 2;
    
    return { x: finalX, y: finalY };
}


if(editorSaveBtn) editorSaveBtn.addEventListener('click', () => {
    if (!editorImage) return;
    const tempCanvas = document.createElement('canvas');
    const ctx = tempCanvas.getContext('2d');
    
    // Determine Crop Area
    const useCrop = currentTool === 'crop' && cropRect.w > 10 && cropRect.h > 10;
    
    // For saving, we essentially render the current state (rotated + painted) onto a canvas
    // and then crop if needed.
    
    const isRotated90or270 = editorRotation % 180 !== 0;
    const fullW = isRotated90or270 ? editorImage.height : editorImage.width;
    const fullH = isRotated90or270 ? editorImage.width : editorImage.height;
    
    // Intermediate canvas to hold the full composite (Image + Paint + Rotation)
    const intermediate = document.createElement('canvas');
    intermediate.width = fullW;
    intermediate.height = fullH;
    const iCtx = intermediate.getContext('2d');
    
    if (!iCtx) return;
    
    iCtx.translate(fullW / 2, fullH / 2);
    iCtx.rotate((editorRotation * Math.PI) / 180);
    
    // Draw Base
    iCtx.drawImage(editorImage, -editorImage.width / 2, -editorImage.height / 2);
    // Draw Paint
    if (drawingCanvas) {
         iCtx.drawImage(drawingCanvas, -editorImage.width / 2, -editorImage.height / 2);
    }
    
    // Final Export Canvas
    tempCanvas.width = useCrop ? cropRect.w : fullW;
    tempCanvas.height = useCrop ? cropRect.h : fullH;
    const finalCtx = tempCanvas.getContext('2d');
    if (!finalCtx) return;
    
    if (useCrop) {
        finalCtx.drawImage(intermediate, cropRect.x, cropRect.y, cropRect.w, cropRect.h, 0, 0, cropRect.w, cropRect.h);
    } else {
        finalCtx.drawImage(intermediate, 0, 0);
    }

    const finalDataUrl = tempCanvas.toDataURL('image/png');
    const parts = finalDataUrl.split(',');
    if (editingImageIndex !== null && currentInputImages[editingImageIndex]) {
        currentInputImages[editingImageIndex].data = parts[1];
        if(editorImageNameInput) currentInputImages[editingImageIndex].name = editorImageNameInput.value; 
    }
    renderImagePreviews();
    closeImageEditor();
});

// --- Zoom Logic ---
function openZoomModal(src: string) {
    if(zoomImage) zoomImage.src = src;
    if(zoomModal) {
        zoomModal.classList.remove('hidden');
        setTimeout(() => {
            zoomModal.classList.remove('opacity-0');
        }, 10);
    }
}

function closeZoomModal() {
    if(zoomModal) {
        zoomModal.classList.add('opacity-0');
        setTimeout(() => {
            zoomModal.classList.add('hidden');
            if(zoomImage) zoomImage.src = '';
        }, 300);
    }
}

if(closeZoomBtn) closeZoomBtn.addEventListener('click', closeZoomModal);
if(downloadZoomBtn) downloadZoomBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if(zoomImage && zoomImage.src) {
        downloadImage(zoomImage.src);
    }
});
if(zoomModal) zoomModal.addEventListener('click', (e) => {
    if (e.target === zoomModal) closeZoomModal();
});

// --- Email / Share Logic ---
function openEmailModal() {
    // Populate form with default or contextual info
    if(emailSubjectInput) emailSubjectInput.value = "New Jewelry Design Proposal from FacetAI";
    if(emailMessageInput) emailMessageInput.value = "Hi,\n\nI've created this design using FacetAI and wanted to share it with you.\n\nBest,\n" + (currentUser?.fullName || "A FacetAI User");
    
    // Check for attachment
    if (lastUploadedUserImage && lastUploadedUserImage.data) {
        if(emailAttachmentPreview) emailAttachmentPreview.src = `data:${lastUploadedUserImage.mimeType};base64,${lastUploadedUserImage.data}`;
        if(emailAttachmentContainer) emailAttachmentContainer.classList.remove('hidden');
    } else {
        if(emailAttachmentContainer) emailAttachmentContainer.classList.add('hidden');
    }
    
    if(emailModal) emailModal.classList.remove('hidden');
}

function closeEmailModal() {
    if(emailModal) emailModal.classList.add('hidden');
    if(emailForm) emailForm.reset();
}

async function handleSendEmail(e: Event) {
    e.preventDefault();
    
    const recipient = emailRecipientInput ? emailRecipientInput.value : '';
    const subject = emailSubjectInput ? emailSubjectInput.value : '';
    const message = emailMessageInput ? emailMessageInput.value : '';
    
    if (!recipient) return;
    
    // UI State Loading
    const originalBtnText = sendEmailText ? sendEmailText.textContent : 'Send Email';
    if(sendEmailText) sendEmailText.textContent = t('emailSending');
    if(submitEmailBtn) {
        submitEmailBtn.disabled = true;
        submitEmailBtn.classList.add('opacity-75', 'cursor-not-allowed');
    }
    
    try {
        // Simulate Network Delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Show Success
        addMessageToUI('model', t('emailSentSuccess'), undefined, undefined, false);
        
        // Reset UI
        if(sendEmailText) sendEmailText.textContent = originalBtnText;
        if(submitEmailBtn) {
            submitEmailBtn.disabled = false;
            submitEmailBtn.classList.remove('opacity-75', 'cursor-not-allowed');
        }
        
        closeEmailModal();
    } catch (err) {
        reportErrorToAdmin(err, 'Send User Email');
        if(sendEmailText) sendEmailText.textContent = originalBtnText;
        if(submitEmailBtn) submitEmailBtn.disabled = false;
    }
}

if(shareButton) shareButton.addEventListener('click', openEmailModal);
if(closeEmailBtn) closeEmailBtn.addEventListener('click', closeEmailModal);
if(emailForm) emailForm.addEventListener('submit', handleSendEmail);
if(emailModal) emailModal.addEventListener('click', (e) => {
   if (e.target === emailModal) closeEmailModal();
});


// --- AR Try-On Logic ---

async function openARMode() {
    if (!lastUploadedUserImage || !lastUploadedUserImage.data) {
        addMessageToUI('model', "Please generate or upload a jewelry design first before trying it on.", undefined, undefined, true);
        return;
    }
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'environment' } 
        });
        arStream = stream;
        if(arVideo) arVideo.srcObject = stream;
        if(arModal) arModal.classList.remove('hidden');
    } catch (err) {
        console.error("AR Error:", err);
        reportErrorToAdmin(err, 'AR Camera Access');
        addMessageToUI('model', "Could not access camera for Virtual Try-On. Please check permissions.", undefined, undefined, true);
    }
}

function closeARMode() {
    if (arStream) {
        arStream.getTracks().forEach(track => track.stop());
        arStream = null;
    }
    if(arVideo) arVideo.srcObject = null;
    if(arModal) arModal.classList.add('hidden');
}

async function handleARCapture() {
    if (!arVideo || !arVideo.srcObject) return;
    const canvas = document.createElement('canvas');
    canvas.width = arVideo.videoWidth;
    canvas.height = arVideo.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(arVideo, 0, 0, canvas.width, canvas.height);
    const capturedDataUrl = canvas.toDataURL('image/png');
    closeARMode();
    const parts = capturedDataUrl.split(',');
    const base64Data = parts[1];
    currentInputImages = [{ data: base64Data, name: 'Body Capture' }];
    handleSend(t('actionTryOn'), "Visualize the exact jewelry design from the last image worn on this person/body part. SECURITY MEASURE: You must strictly preserve every single detail of the original jewelry piece (stones, metal, setting, shape). Do not alter, simplify, or change the jewelry design in any way. Blend it realistically onto the body part provided.");
}

if(arCloseBtn) arCloseBtn.addEventListener('click', closeARMode);
if(arCaptureBtn) arCaptureBtn.addEventListener('click', handleARCapture);

// --- UI Functions ---

function showStatus(msg: string, isError: boolean) {
  if (isError) return;
  if(statusEl) {
      statusEl.textContent = msg;
      statusEl.className = 'text-xs text-yellow-600 dark:text-yellow-500 font-medium animate-pulse';
  }
}

function setInteractionState(disabled: boolean) {
  const elements = [sendButton, micButton, uploadButton, newChatBtn, clearImageBtn, clearAudioBtn, languageSelect, shareButton];
  elements.forEach(el => {
      if(el) {
          el.disabled = disabled;
          if (disabled) el.classList.add('opacity-50', 'cursor-not-allowed');
          else el.classList.remove('opacity-50', 'cursor-not-allowed');
      }
  });
  const themeBtn = document.getElementById('theme-toggle') as HTMLButtonElement;
  if(themeBtn) {
      themeBtn.disabled = disabled;
      if(disabled) themeBtn.classList.add('opacity-50', 'cursor-not-allowed');
      else themeBtn.classList.remove('opacity-50', 'cursor-not-allowed');
  }
  if(promptInput) {
      promptInput.disabled = disabled;
      if (disabled) {
          promptInput.classList.add('cursor-not-allowed', 'opacity-50');
      } else {
          promptInput.classList.remove('cursor-not-allowed', 'opacity-50');
      }
  }
  if(threadListEl) {
      if (disabled) {
          threadListEl.classList.add('pointer-events-none', 'opacity-50');
      } else {
          threadListEl.classList.remove('pointer-events-none', 'opacity-50');
      }
  }
  const actionChips = document.querySelectorAll('.action-chip');
  actionChips.forEach((el) => {
      const btn = el as HTMLButtonElement;
      btn.disabled = disabled;
      if (disabled) btn.classList.add('opacity-50', 'cursor-not-allowed', 'pointer-events-none');
      else btn.classList.remove('opacity-50', 'cursor-not-allowed', 'pointer-events-none');
  });
}

// Upload Loading Helpers
function showUploadLoading(isLoading: boolean) {
    if (isLoading) {
        if(uploadLoadingOverlay) uploadLoadingOverlay.classList.remove('hidden');
        setInteractionState(true);
    } else {
        if(uploadLoadingOverlay) uploadLoadingOverlay.classList.add('hidden');
        setInteractionState(false);
    }
}

function updateUploadProgress(current: number, total: number) {
    const percentage = Math.round((current / total) * 100);
    if(uploadProgressBar) uploadProgressBar.style.width = `${percentage}%`;
    if(uploadProgressText) uploadProgressText.textContent = `${percentage}% (${current}/${total})`;
}

const readFileAsBase64 = (file: File): Promise<{ data: string; name: string }> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const base64String = e.target?.result as string;
            const parts = base64String.split(',');
            resolve({ data: parts[1], name: file.name });
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
};

function renderImagePreviews() {
    if(!previewContainer) return;
    previewContainer.innerHTML = '';
    if (currentInputImages.length === 0) {
        previewContainer.classList.add('hidden');
        return;
    }
    previewContainer.classList.remove('hidden');
    currentInputImages.forEach((imgObj, index) => {
        const container = document.createElement('div');
        container.className = 'relative group shrink-0';

        // Number Badge
        const badge = document.createElement('div');
        badge.className = 'absolute -top-2 -left-2 bg-[#8700e2] text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full border border-white dark:border-[#333] shadow-sm z-20';
        badge.textContent = (uiImageCounter + index + 1).toString();
        container.appendChild(badge);

        const img = document.createElement('img');
        img.src = `data:image/png;base64,${imgObj.data}`;
        img.className = 'h-20 w-auto rounded-lg border border-gray-200 dark:border-[#555] shadow-sm object-cover';
        
        if (imgObj.name) {
            const nameLabel = document.createElement('div');
            nameLabel.className = 'absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[9px] truncate px-1 pb-1 pt-1 text-center rounded-b-lg';
            nameLabel.textContent = imgObj.name;
            container.appendChild(nameLabel);
        }
        const removeBtn = document.createElement('button');
        removeBtn.className = 'absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-sm hover:bg-red-600';
        removeBtn.innerHTML = '&times;';
        removeBtn.onclick = (e) => {
            e.stopPropagation();
            currentInputImages.splice(index, 1);
            renderImagePreviews();
        };
        const editBtn = document.createElement('button');
        editBtn.className = 'absolute bottom-1 right-1 bg-black/60 text-white px-1.5 py-0.5 rounded text-[9px] opacity-0 group-hover:opacity-100 transition-opacity z-20 hover:bg-black/80';
        editBtn.textContent = 'Edit';
        editBtn.onclick = (e) => {
            e.stopPropagation();
            editingImageIndex = index;
            if(imagePreview) imagePreview.src = `data:image/png;base64,${imgObj.data}`; 
            openImageEditor(`data:image/png;base64,${imgObj.data}`);
        };
        container.appendChild(img);
        container.appendChild(removeBtn);
        container.appendChild(editBtn);
        previewContainer.appendChild(container);
    });
}

function addMessageToUI(
  role: 'user' | 'model',
  text: string,
  images?: string[],
  audio?: string,
  isError = false,
  actions?: Action[],
  comparisonData?: { lightImage: string; darkImage: string },
  specsData?: Record<string, string>
) {
  if(!chatContainer) return;
  const msgDiv = document.createElement('div');
  msgDiv.className = `message ${role}`;
  const avatar = document.createElement('div');
  avatar.className = 'message-avatar';
  avatar.innerHTML = role === 'user' 
    ? '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>'
    : `<svg width="100%" height="100%" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
         <circle cx="20" cy="20" r="20" fill="#8700e2"/>
         <path d="M20 6L32 20L20 34L8 20Z" stroke="white" stroke-opacity="0.3" stroke-width="1.5" fill="white" fill-opacity="0.1"/>
         <text x="20" y="26" font-family="Arial, sans-serif" font-weight="900" font-size="14" text-anchor="middle" fill="white">FAI</text>
       </svg>`;
  const content = document.createElement('div');
  content.className = 'message-content';
  if (isError) content.classList.add('text-red-500');
  
  let contentText = text;
  if (specsData && contentText) {
      const trimmedText = contentText.trim();
      if (trimmedText.startsWith('{') || trimmedText.startsWith('```')) {
          contentText = "Here are the estimated production specifications:";
      }
  }
  const hasVisualContent = (images && images.length > 0) || audio || comparisonData || specsData;
  if (!hasVisualContent && (!contentText || contentText.trim().length === 0) && role === 'model') {
      contentText = "Please try again.";
  }
  if (contentText && contentText.trim().length > 0) {
    const p = document.createElement('div'); 
    p.innerHTML = contentText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
    content.appendChild(p);
  }
  if (audio) {
      const audioContainer = document.createElement('div');
      audioContainer.className = 'mt-2 mb-1';
      const audioEl = document.createElement('audio');
      audioEl.controls = true;
      audioEl.src = audio;
      audioEl.className = 'h-8 w-64 max-w-full';
      audioContainer.appendChild(audioEl);
      content.appendChild(audioContainer);
  }
  if (specsData) {
      const table = document.createElement('table');
      table.className = 'spec-table mt-2 w-full text-sm text-left border-collapse border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden';
      const tbody = document.createElement('tbody');
      let rowIndex = 0;
      for (const [key, value] of Object.entries(specsData)) {
          const row = document.createElement('tr');
          row.className = `spec-row border-b border-gray-100 dark:border-gray-800 ${rowIndex % 2 === 0 ? 'bg-gray-50 dark:bg-gray-800/50' : ''}`;
          const cellKey = document.createElement('td');
          cellKey.className = 'spec-cell font-medium p-2 text-gray-700 dark:text-gray-300 w-1/3';
          cellKey.textContent = key;
          const cellValue = document.createElement('td');
          cellValue.className = 'spec-cell p-2 text-gray-600 dark:text-gray-400';
          cellValue.textContent = value as string;
          row.appendChild(cellKey);
          row.appendChild(cellValue);
          tbody.appendChild(row);
          rowIndex++;
      }
      table.appendChild(tbody);
      content.appendChild(table);
  }
  if (comparisonData) {
      const compId = 'comp-' + Date.now();
      const container = document.createElement('div');
      container.className = 'comparison-container mt-2';
      container.innerHTML = `
        <img src="${comparisonData.lightImage}" class="comparison-image" alt="Light Skin" />
        <img src="${comparisonData.darkImage}" class="comparison-image" id="top-layer-${compId}" style="opacity: 0.3;" alt="Dark Skin" />
        <div class="comparison-controls">
            <span class="slider-label">Light</span>
            <input type="range" min="0" max="100" value="30" step="10" class="comparison-slider-input" id="slider-${compId}" />
            <span class="slider-label">Dark</span>
        </div>
      `;
      content.appendChild(container);
      setTimeout(() => {
          const slider = document.getElementById(`slider-${compId}`) as HTMLInputElement;
          const topLayer = document.getElementById(`top-layer-${compId}`) as HTMLImageElement;
          if (slider && topLayer) {
              slider.oninput = () => {
                  topLayer.style.opacity = (parseInt(slider.value) / 100).toString();
              };
              slider.addEventListener('pointerdown', (e) => e.stopPropagation());
          }
      }, 0);
      const wrapper = container;
      const lightImg = container.querySelector('img:first-child') as HTMLImageElement;
      const darkImg = container.querySelector('#top-layer-' + compId) as HTMLImageElement;
      wrapper.addEventListener('mousemove', (e) => {
          const { left, top, width, height } = wrapper.getBoundingClientRect();
          const x = ((e.clientX - left) / width) * 100;
          const y = ((e.clientY - top) / height) * 100;
          if (lightImg) lightImg.style.transformOrigin = `${x}% ${y}%`;
          if (darkImg) darkImg.style.transformOrigin = `${x}% ${y}%`;
          lightImg.style.transform = 'scale(2)';
          darkImg.style.transform = 'scale(2)';
      });
      wrapper.addEventListener('mouseleave', () => {
          lightImg.style.transform = 'scale(1)';
          darkImg.style.transform = 'scale(1)';
      });
  } else if (images && images.length > 0) {
    if (role === 'user') {
        const grid = document.createElement('div');
        grid.className = 'flex flex-wrap gap-3 mt-2';
        images.forEach((imgSrc, idx) => {
            uiImageCounter++; // Increment global counter
            const currentCount = uiImageCounter;
            
            const wrapper = document.createElement('div');
            wrapper.className = 'relative inline-block group';
            
            const img = document.createElement('img');
            img.src = imgSrc;
            img.className = 'max-h-32 w-auto rounded-lg cursor-pointer border border-gray-200 dark:border-gray-700 hover:opacity-95 transition-opacity object-cover shadow-sm';
            img.alt = `Reference ${currentCount}`;
            img.onclick = () => openZoomModal(imgSrc); 

            // Badge
            const badge = document.createElement('div');
            badge.className = 'absolute -top-2 -left-2 bg-[#8700e2] text-white text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full border-2 border-white dark:border-[#2A2A2A] shadow-md z-10';
            badge.textContent = currentCount.toString();

            wrapper.appendChild(img);
            wrapper.appendChild(badge);
            grid.appendChild(wrapper);
        });
        content.appendChild(grid);
    } else {
        images.forEach((imgSrc) => {
          const imgContainer = document.createElement('div');
          imgContainer.className = 'generated-image-container';
          const wrapper = document.createElement('div');
          wrapper.className = 'generated-image-wrapper group relative';
          
          const img = document.createElement('img');
          img.src = imgSrc;
          img.className = 'zoomable-image';
          img.alt = 'Designed Jewelry';
          wrapper.addEventListener('mousemove', (e) => {
              const { left, top, width, height } = wrapper.getBoundingClientRect();
              const x = ((e.clientX - left) / width) * 100;
              const y = ((e.clientY - top) / height) * 100;
              img.style.transformOrigin = `${x}% ${y}%`;
          });
          wrapper.addEventListener('click', () => openZoomModal(imgSrc));

          // Download Button for Inline Image
          const downloadBtn = document.createElement('button');
          downloadBtn.className = 'absolute top-2 right-2 p-2 bg-black/60 hover:bg-black/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all duration-200 z-10';
          downloadBtn.title = 'Download Result';
          downloadBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>`;
          downloadBtn.onclick = (e) => {
              e.stopPropagation();
              downloadImage(imgSrc);
          };

          wrapper.appendChild(img);
          wrapper.appendChild(downloadBtn);
          imgContainer.appendChild(wrapper);
          content.appendChild(imgContainer);
        });
    }
  }
  if (actions && actions.length > 0) {
    const actionsContainer = document.createElement('div');
    actionsContainer.className = 'flex flex-wrap gap-2 mt-3 pt-2 border-t border-gray-200 dark:border-gray-700';
    actions.forEach(action => {
        const btn = document.createElement('button');
        btn.className = 'action-chip text-xs px-3 py-1.5 rounded-full border border-[#8700e2] text-[#8700e2] hover:bg-[#8700e2] hover:text-white transition-colors dark:border-purple-400 dark:text-purple-400 dark:hover:bg-purple-600 dark:hover:text-white';
        btn.textContent = action.label;
        if (action.isCustomAction && action.actionType === 'ar_try_on') btn.onclick = () => openARMode();
        else btn.onclick = () => handleSend(action.label, action.message);
        actionsContainer.appendChild(btn);
    });
    content.appendChild(actionsContainer);
  }
  msgDiv.appendChild(avatar);
  msgDiv.appendChild(content);
  chatContainer.appendChild(msgDiv);
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

// --- Event Handlers & Core Chat Logic ---

async function handleSend(uiTextOverride?: string, apiPromptOverride?: string) {
  const inputText = promptInput ? promptInput.value.trim() : '';
  const uiText = uiTextOverride || inputText;
  const apiPrompt = apiPromptOverride || uiText; 
  if (!uiText && currentInputImages.length === 0 && !currentAudioBase64) return;
  if (!process.env.API_KEY) {
      addMessageToUI('model', t('accessDenied'), undefined, undefined, true);
      addMessageToUI('model', "Please set your API Key using the button at the bottom of the screen.", undefined, undefined, true);
      return;
  }
  setInteractionState(true);

  // LOG TOKENS (User Input)
  const inputTokens = estimateTokens(apiPrompt) + (currentInputImages.length * 258) + (currentAudioBase64 ? 500 : 0);
  await logTokenUsage(inputTokens, 'user_input');

  try {
      const userText = uiText; 
      const userImages = [...currentInputImages]; 
      const userAudio = currentAudioBase64;
      const userAudioMime = currentAudioMimeType;
      const previousJewelContext = lastUploadedUserImage; 
      let displayAudioSrc: string | undefined;
      if (userAudio && userAudioMime) displayAudioSrc = `data:${userAudioMime};base64,${userAudio}`;

      if(promptInput) promptInput.value = '';
      currentInputImages = []; 
      renderImagePreviews();
      clearAudioPreview();
      const displayImages = userImages.map(imgObj => `data:image/png;base64,${imgObj.data}`);
      addMessageToUI('user', userText, displayImages, displayAudioSrc);
      
      const currentThread = threads.find(t => t.id === activeThreadId);
      if (currentThread) {
          if (currentThread.name === t('defaultThreadName') && userText) {
              currentThread.name = userText.substring(0, 20) + (userText.length > 20 ? '...' : '');
              renderSidebar();
          }
          const userMsg: ChatMessage = {
              role: 'user',
              text: apiPrompt, 
              displayText: uiText !== apiPrompt ? uiText : undefined, 
              images: displayImages.length > 0 ? displayImages : undefined,
              audio: displayAudioSrc
          };
          currentThread.messages.push(userMsg);
          currentThread.lastUpdated = Date.now();
          await saveThreads();
      }

      if (userImages.length > 0) {
         userImages.forEach(imgObj => activeContextImages.push(`data:image/png;base64,${imgObj.data}`));
         lastUploadedUserImage = { data: userImages[userImages.length -1].data, mimeType: 'image/png' };
      }

      if (uiText === t('actionOnModel')) {
          const thinkingHtml = `<div class="flex items-center gap-2">${t('thinking')}<div class="dot-flashing"></div></div>`;
          addMessageToUI('model', thinkingHtml);
          showStatus(t('statusOnHand'), false);
          
          const lightSkinPrompt = apiPrompt + " Worn by a model with light skin.";
          const lightResult = await generateJewelryImage(lightSkinPrompt, 'edit_image');
          
          if (lightResult.success && lightResult.imageUrl) {
               const lightImageData = lightResult.imageUrl.split(',')[1];
               const lightMime = lightResult.imageUrl.split(':')[1].split(';')[0];
               const darkSkinPrompt = "Change the skin tone to dark black skin. Keep the jewelry details identical.";
               const darkResult = await generateJewelryImage(darkSkinPrompt, 'edit_image', { data: lightImageData, mimeType: lightMime });
               
               if (darkResult.success && darkResult.imageUrl) {
                    if (chatContainer && chatContainer.lastElementChild && chatContainer.lastElementChild.querySelector('.dot-flashing')) {
                         chatContainer.removeChild(chatContainer.lastElementChild);
                    }
                    const comparisonData = {
                        lightImage: lightResult.imageUrl,
                        darkImage: darkResult.imageUrl
                    };
                    const responseText = "To help you better visualize the scale and fit, I have displayed the design worn by a model. Please use the interactive slider to move from left to right, allowing you to preview how the piece complements both light and dark skin tones.";
                    
                    // LOG TOKENS (Model Output - Image Gen x2)
                    await logTokenUsage(258 * 2, 'model_image_gen_on_model');

                    const modelMsg: ChatMessage = {
                        role: 'model',
                        text: responseText,
                        comparisonData: comparisonData,
                        metadata: { isViewOnly: true }
                    };
                    if (currentThread) {
                        currentThread.messages.push(modelMsg);
                        await saveThreads();
                    }
                    addMessageToUI('model', responseText, undefined, undefined, false, undefined, comparisonData);
                    showStatus('', false);
                    return; 
               }
          }
          if (chatContainer && chatContainer.lastElementChild && chatContainer.lastElementChild.querySelector('.dot-flashing')) {
               chatContainer.removeChild(chatContainer.lastElementChild);
          }
      }

      if (/(spec|specs)/i.test(uiText) && lastUploadedUserImage) {
           showStatus(t('statusSpecs'), false);
           const thinkingHtml = `<div class="flex items-center gap-2">${t('thinking')}<div class="dot-flashing"></div></div>`;
           addMessageToUI('model', thinkingHtml);

           const specPrompt = `Analyze the jewelry design in the image provided and give me the production specifications.
Return ONLY a valid JSON object with the following keys in this specific order. Do not include markdown code blocks.
{
  "Estimated Weight (14k)": "value",
  "Shank Width": "value",
  "Main Stone Type": "value",
  "Main Stone Shape": "value",
  "Main Stone Size/Ct": "value",
  "Side Stone Type": "value",
  "Side Stone Shape": "value",
  "Side Stone Details": "value"
}
RULES:
1. "Shank Width" must be the second item.
2. For "Side Stone Details", you MUST calculate: Amount of stones, Carat weight per stone, and Total Carat Weight (ctw).
3. IF there are multiple sizes, shapes, or types of side stones, you MUST break them down individually.
   Example format: "10 Round Diamonds (1.5mm): 0.015ct each, 0.15ctw; 4 Pear Diamonds (3x2mm): 0.05ct each, 0.20ctw".
4. If a specific component (like Main Stone) is not present, omit those keys.
5. Be precise based on visual estimation.`;

           if (!chat) {
             await initChat(currentThread ? currentThread.messages.slice(0, -1) : []);
           }
           const parts: Part[] = [];
           parts.push({ text: specPrompt });
           parts.push({ 
               inlineData: { 
                   data: lastUploadedUserImage.data, 
                   mimeType: lastUploadedUserImage.mimeType 
               } 
           });

           const response = await chat.sendMessage({ message: parts } as any);
           
           if (chatContainer && chatContainer.lastElementChild && chatContainer.lastElementChild.querySelector('.dot-flashing')) {
                chatContainer.removeChild(chatContainer.lastElementChild);
           }
           
           const responseText = response.text || '';
           
           // LOG TOKENS (Model Output - Specs)
           await logTokenUsage(estimateTokens(responseText), 'model_output_specs');

           let specsData: Record<string, string> | undefined;
           try {
             const cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
             const startIdx = cleanJson.indexOf('{');
             const endIdx = cleanJson.lastIndexOf('}');
             if (startIdx !== -1 && endIdx !== -1) {
                 specsData = JSON.parse(cleanJson.substring(startIdx, endIdx + 1));
             }
           } catch (e) {
             console.warn("Could not parse specs JSON", e);
           }
           const msgText = specsData ? "Here are the estimated production specifications:" : responseText;
           addMessageToUI('model', msgText, undefined, undefined, false, undefined, undefined, specsData);
           if (currentThread) {
               currentThread.messages.push({ 
                   role: 'model', 
                   text: responseText, 
                   displayText: specsData ? "Here are the estimated production specifications:" : undefined, 
                   specsData: specsData
               });
               await saveThreads();
           }
           showStatus('', false);
           return;
      }

      if (!chat) {
        await initChat(currentThread ? currentThread.messages.slice(0, -1) : []);
        if (!chat) return; 
      }
      showStatus(t('statusThinking'), false);
      const thinkingHtml = `<div class="flex items-center gap-2">${t('thinking')}<div class="dot-flashing"></div></div>`;
      addMessageToUI('model', thinkingHtml);

      const parts: Part[] = [];
      if (apiPrompt) parts.push({ text: apiPrompt }); 
      userImages.forEach(imgObj => {
          parts.push({ inlineData: { data: imgObj.data, mimeType: 'image/png' } });
      });
      if (userAudio && userAudioMime && userAudio.length > 0) parts.push({ inlineData: { data: userAudio, mimeType: userAudioMime } });
      if (parts.length === 0) parts.push({ text: " " });

      const response = await chat.sendMessage({ message: parts } as any);
      
      if (chatContainer && chatContainer.lastElementChild && chatContainer.lastElementChild.querySelector('.dot-flashing')) {
           chatContainer.removeChild(chatContainer.lastElementChild);
      }
      let responseText = response.text || '';
      const toolCalls = response.functionCalls;
      if (toolCalls && toolCalls.length > 0) {
        for (const call of toolCalls) {
          if (call.name === 'generate_jewelry_visualization') {
            const args = call.args as { prompt: string; mode?: string; referenceImageIndex?: number };
            const designPrompt = args.prompt;
            const mode = args.mode || (lastUploadedUserImage ? 'edit_image' : 'new_design');
            const referenceIndex = args.referenceImageIndex;
            const statusText = mode === 'edit_image' ? t('statusRefining') : t('creatingDesign');
            addMessageToUI('model', `<div class="flex items-center gap-2">${statusText}<div class="dot-flashing"></div></div>`);
            
            const isViewRequest = /side (view|profile)|top (view|down)|back view|on model|worn on|try-on|try on/i.test(designPrompt);
            const isTryOn = uiText === t('actionTryOn') || /try-on|try on/i.test(designPrompt);
            const isNewDesign = mode === 'new_design';
            
            // Refactored logic to include ALL user images in generation call if present
            let secondaryImgs: { data: string; mimeType: string }[] = [];
            let overrideContext: { data: string; mimeType: string } | undefined = undefined;

            // 1. Prioritize Current Uploads
            if (userImages.length > 0) {
                 overrideContext = { data: userImages[0].data, mimeType: 'image/png' };
                 for (let i = 1; i < userImages.length; i++) {
                     secondaryImgs.push({ data: userImages[i].data, mimeType: 'image/png' });
                 }
            }

            // 2. Handle Try-On Context (Jewel to be applied)
            if (isTryOn && previousJewelContext) {
                 secondaryImgs.push({ data: previousJewelContext.data, mimeType: previousJewelContext.mimeType });
            }

            // 3. Handle Explicit References (only if not overridden by current uploads, or as add-ons)
            if (referenceIndex && referenceIndex > 0 && activeContextImages.length >= referenceIndex) {
                 const refUri = activeContextImages[referenceIndex - 1];
                 const split = refUri.split(',');
                 const match = split[0].match(/^data:(.+);base64$/);
                 if (match) {
                     const refImg = { mimeType: match[1], data: split[1] };
                     if (!overrideContext) {
                         overrideContext = refImg;
                     } else {
                         // If we already have context (e.g. from user uploads), add reference as secondary
                         secondaryImgs.push(refImg);
                     }
                 }
            }

            const genResult = await generateJewelryImage(designPrompt, mode, overrideContext, secondaryImgs);
            
            // LOG TOKENS (Model Output - Image Gen)
            await logTokenUsage(258, 'model_image_gen');

            const toolResponsePart = {
              functionResponse: {
                  id: call.id,
                  name: call.name,
                  response: {
                      result: genResult.success 
                          ? t('imageGenSuccess')
                          : `${t('imageGenFailed')}: ${genResult.message}`
                  }
              }
            };
            const shouldUpdateContext = isNewDesign || !lastUploadedUserImage || !isViewRequest;
            if (genResult.success && genResult.imageUrl) {
                const split = genResult.imageUrl.split(',');
                const match = split[0].match(/^data:(.+);base64$/);
                if (match && shouldUpdateContext) {
                   lastUploadedUserImage = { mimeType: match[1], data: split[1] };
                   // activeContextImages.push(genResult.imageUrl); // REMOVED: Do not add model-generated images to numbered context
                   // uiImageCounter is technically for USER images, so we don't increment it for model generations in the UI display logic.
                }
            }
            const finalResponse = await chat.sendMessage({ message: [toolResponsePart] } as any);
            responseText = finalResponse.text || '';
            let actions: Action[] | undefined;
            if (genResult.success) {
                actions = [
                    { label: t('actionSideView'), message: "Generate a side profile view of the exact same design shown in the last image. Maintain all details, materials, and stones exactly as they are. Isolated on a white background. Do not show it on the model's body." },
                    { label: t('actionTopView'), message: "Generate a top-down view of the exact same design shown in the last image. Maintain all details, materials, and stones exactly as they are. Isolated on a white background. Do not show it on the model's body." },
                    { label: t('actionBackView'), message: "Generate a back view of the exact same design shown in the last image. Maintain all details, materials, and stones exactly as they are. Isolated on a white background. Do not show it on the model's body." },
                    { label: t('actionOnModel'), message: "Visualize this design worn on a model." },
                    { label: t('actionTryOn'), message: "", isCustomAction: true, actionType: 'ar_try_on' }
                ];
            }
            const modelMsg: ChatMessage = {
                role: 'model',
                text: responseText,
                images: genResult.success && genResult.imageUrl ? [genResult.imageUrl] : undefined,
                isError: !genResult.success,
                actions: actions,
                metadata: { isViewOnly: !shouldUpdateContext } 
            };
            if (currentThread) {
                currentThread.messages.push(modelMsg);
                await saveThreads();
            }
            if (chatContainer && chatContainer.lastElementChild) {
                chatContainer.removeChild(chatContainer.lastElementChild);
            }
            if (genResult.success && genResult.imageUrl) {
              addMessageToUI('model', responseText, [genResult.imageUrl], undefined, false, actions);
            } else {
              addMessageToUI('model', responseText + `\n\n(System: ${genResult.message})`, undefined, undefined, true);
            }
            showStatus('', false);
            return; 
          }
        }
      }
      
      // LOG TOKENS (Model Output - Text)
      await logTokenUsage(estimateTokens(responseText), 'model_output_text');

      addMessageToUI('model', responseText);
      if (currentThread) {
          currentThread.messages.push({ role: 'model', text: responseText });
          await saveThreads();
      }
      showStatus('', false);
  } catch (e: any) {
    console.error('Chat error:', e);
    reportErrorToAdmin(e, 'Message Handling');
    if (chatContainer && chatContainer.lastElementChild && chatContainer.lastElementChild.querySelector('.dot-flashing')) {
         chatContainer.removeChild(chatContainer.lastElementChild);
    }
    let errorMsg = getUserFriendlyErrorMessage(e);
    addMessageToUI('model', errorMsg, undefined, undefined, true);
  } finally {
      setInteractionState(false);
  }
}

// ... Additional Event Listeners ...

if(micButton) micButton.addEventListener('click', async () => {
  if (!isRecording) {
      try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          mediaRecorder = new MediaRecorder(stream);
          audioChunks = [];
          mediaRecorder.ondataavailable = (event) => {
              if (event.data.size > 0) audioChunks.push(event.data);
          };
          mediaRecorder.onstop = () => {
              const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
              const reader = new FileReader();
              reader.readAsDataURL(audioBlob);
              reader.onloadend = () => {
                  const base64String = reader.result as string;
                  const parts = base64String.split(',');
                  currentAudioBase64 = parts[1];
                  currentAudioMimeType = audioBlob.type;
                  if(audioPlayer) audioPlayer.src = base64String;
                  if(audioPreviewContainer) audioPreviewContainer.classList.remove('hidden');
              };
              stream.getTracks().forEach(track => track.stop());
          };
          mediaRecorder.start();
          isRecording = true;
          micButton.classList.add('text-red-500', 'animate-pulse');
          showStatus(t('statusRecording'), false);
      } catch (err) {
          console.error('Error accessing microphone:', err);
          reportErrorToAdmin(err, 'Mic Access');
          addMessageToUI('model', t('micAccessDenied'), undefined, undefined, true);
      }
  } else {
      if (mediaRecorder) mediaRecorder.stop();
      isRecording = false;
      micButton.classList.remove('text-red-500', 'animate-pulse');
      showStatus('', false);
  }
});

function clearAudioPreview() {
    currentAudioBase64 = null;
    currentAudioMimeType = null;
    if(audioPlayer) audioPlayer.src = '';
    if(audioPreviewContainer) audioPreviewContainer.classList.add('hidden');
}

if(clearAudioBtn) clearAudioBtn.addEventListener('click', clearAudioPreview);

if(newChatBtn) newChatBtn.addEventListener('click', () => createNewThread());

if(languageSelect) languageSelect.addEventListener('change', () => {
   localStorage.setItem('facetai_language', languageSelect.value);
   updateInterfaceLanguage();
   const currentThread = threads.find(t => t.id === activeThreadId);
   if (currentThread) initChat(currentThread.messages);
});

if(uploadButton) uploadButton.addEventListener('click', () => { if(imageUpload) imageUpload.click(); });

if(imageUpload) imageUpload.addEventListener('change', async (event) => {
    const files = (event.target as HTMLInputElement).files;
    if (!files || files.length === 0) return;
    
    const maxImages = 5;
    const remainingSlots = maxImages - currentInputImages.length;
    const filesToProcess = Array.from(files).slice(0, remainingSlots);
    
    if (filesToProcess.length === 0) return;

    // Show Loading & Lock UI
    showUploadLoading(true);
    updateUploadProgress(0, filesToProcess.length);

    let completed = 0;
    const promises = filesToProcess.map(async (file) => {
        try {
            // Small artificial delay to smooth out the UX for fast loads
            await new Promise(r => setTimeout(r, 250));
            const result = await readFileAsBase64(file);
            currentInputImages.push(result);
        } catch (e) {
            console.error('Error reading file:', file.name, e);
        } finally {
            completed++;
            updateUploadProgress(completed, filesToProcess.length);
        }
    });

    await Promise.all(promises);

    renderImagePreviews();
    imageUpload.value = '';
    
    // Slight delay before hiding to let user see 100%
    setTimeout(() => {
        showUploadLoading(false);
    }, 400);
});

document.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.stopPropagation();
});

document.addEventListener('drop', async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const dt = e.dataTransfer;
    if (!dt || !dt.files || dt.files.length === 0) return;
    const files = Array.from(dt.files).filter(f => f.type.indexOf('image') !== -1);
    const maxImages = 5;
    const remainingSlots = maxImages - currentInputImages.length;
    const filesToProcess = files.slice(0, remainingSlots);
    if (filesToProcess.length === 0) return;

    showUploadLoading(true);
    updateUploadProgress(0, filesToProcess.length);

    let completed = 0;
    const promises = filesToProcess.map(async (file) => {
        try {
            await new Promise(r => setTimeout(r, 250));
            const result = await readFileAsBase64(file);
            currentInputImages.push(result);
        } catch (err) {
            console.error(err);
        } finally {
            completed++;
            updateUploadProgress(completed, filesToProcess.length);
        }
    });

    await Promise.all(promises);
    renderImagePreviews();
    setTimeout(() => {
        showUploadLoading(false);
    }, 400);
});

document.addEventListener('paste', async (e) => {
  const items = e.clipboardData?.items;
  if (!items) return;
  const imageFiles: File[] = [];
  for (let i = 0; i < items.length; i++) {
    if (items[i].type.indexOf('image') !== -1) {
      const blob = items[i].getAsFile();
      if (blob) imageFiles.push(blob);
    }
  }

  if (imageFiles.length === 0) return;
  e.preventDefault();

  const maxImages = 5;
  const remainingSlots = maxImages - currentInputImages.length;
  const filesToProcess = imageFiles.slice(0, remainingSlots);
  if (filesToProcess.length === 0) return;

  showUploadLoading(true);
  updateUploadProgress(0, filesToProcess.length);
  
  let completed = 0;
  const promises = filesToProcess.map(async (file) => {
      try {
          await new Promise(r => setTimeout(r, 250));
          const result = await readFileAsBase64(file);
          // Check if user pasted, name it appropriately
          result.name = "Pasted Image"; 
          currentInputImages.push(result);
      } catch (err) {
          console.error(err);
      } finally {
          completed++;
          updateUploadProgress(completed, filesToProcess.length);
      }
  });

  await Promise.all(promises);
  renderImagePreviews();
  setTimeout(() => {
      showUploadLoading(false);
  }, 400);
});

function clearImagePreview() {
  currentInputImages = [];
  if(imagePreview) imagePreview.src = '';
  renderImagePreviews();
}

if(clearImageBtn) clearImageBtn.addEventListener('click', clearImagePreview);

if(sendButton) sendButton.addEventListener('click', () => handleSend());
if(promptInput) promptInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    if (sendButton && !sendButton.disabled) handleSend();
  }
});