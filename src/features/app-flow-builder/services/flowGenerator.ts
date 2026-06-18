import { v4 as uuidv4 } from 'uuid';
import type { AppType, FlowDepth, AppFeature, GeneratedFlow, FlowStage, FlowScreen } from '@/store/types';

// ============================================
// Screen Definitions Library
// ============================================

interface ScreenDefinition {
  name: string;
  explanation: string;
  required: boolean;
  defaultStages: string[]; // Which stages this screen belongs to by default
}

const SCREEN_LIBRARY: Record<string, ScreenDefinition> = {
  // Entry Screens
  splash: {
    name: 'Splash Screen',
    explanation: 'First screen users see when opening the app. Shows your logo and brand while the app loads.',
    required: true,
    defaultStages: ['entry'],
  },
  welcome: {
    name: 'Welcome Screen',
    explanation: 'Introduces your app\'s value proposition and sets expectations for new users.',
    required: true,
    defaultStages: ['entry'],
  },
  
  // Setup Screens
  onboarding: {
    name: 'Onboarding',
    explanation: 'Guides users through key features and helps them understand how to use your app effectively.',
    required: false,
    defaultStages: ['setup'],
  },
  signup: {
    name: 'Sign Up',
    explanation: 'Allows new users to create an account with email, phone, or social login.',
    required: false,
    defaultStages: ['setup'],
  },
  signin: {
    name: 'Sign In',
    explanation: 'Lets existing users access their account securely.',
    required: false,
    defaultStages: ['setup'],
  },
  forgotPassword: {
    name: 'Forgot Password',
    explanation: 'Helps users recover access if they forget their password.',
    required: false,
    defaultStages: ['setup'],
  },
  permissions: {
    name: 'Permissions Request',
    explanation: 'Asks users to grant necessary permissions like notifications, location, or camera access.',
    required: false,
    defaultStages: ['setup'],
  },
  profileSetup: {
    name: 'Profile Setup',
    explanation: 'Collects essential user information to personalize their experience.',
    required: false,
    defaultStages: ['setup'],
  },
  accountConnect: {
    name: 'Account Connection',
    explanation: 'Links external accounts (bank, social media, etc.) to enhance functionality.',
    required: false,
    defaultStages: ['setup'],
  },
  
  // Core Experience Screens
  home: {
    name: 'Home / Dashboard',
    explanation: 'Main landing screen showing personalized content, key metrics, or featured items.',
    required: true,
    defaultStages: ['core'],
  },
  discover: {
    name: 'Discover / Browse',
    explanation: 'Helps users explore content, products, or people they might be interested in.',
    required: false,
    defaultStages: ['core'],
  },
  search: {
    name: 'Search',
    explanation: 'Allows users to find specific content, products, or information quickly.',
    required: false,
    defaultStages: ['core'],
  },
  feed: {
    name: 'Feed',
    explanation: 'Shows a continuous stream of relevant content, posts, or updates.',
    required: false,
    defaultStages: ['core'],
  },
  detail: {
    name: 'Detail View',
    explanation: 'Displays comprehensive information about a selected item, product, or piece of content.',
    required: false,
    defaultStages: ['core'],
  },
  create: {
    name: 'Create / Compose',
    explanation: 'Enables users to add new content, post updates, or create items.',
    required: false,
    defaultStages: ['core'],
  },
  transactions: {
    name: 'Transactions',
    explanation: 'Shows history of financial transactions, purchases, or payments.',
    required: false,
    defaultStages: ['core'],
  },
  budgets: {
    name: 'Budgets',
    explanation: 'Helps users track spending limits and manage their budget goals.',
    required: false,
    defaultStages: ['core'],
  },
  alerts: {
    name: 'Alerts & Notifications',
    explanation: 'Displays important alerts, reminders, or system notifications.',
    required: false,
    defaultStages: ['core'],
  },
  messages: {
    name: 'Messages / Chat',
    explanation: 'Enables direct communication between users through text, voice, or video.',
    required: false,
    defaultStages: ['core'],
  },
  inbox: {
    name: 'Inbox',
    explanation: 'Central hub for all incoming messages, notifications, or communications.',
    required: false,
    defaultStages: ['core'],
  },
  saved: {
    name: 'Saved / Bookmarks',
    explanation: 'Stores items, posts, or content that users want to reference later.',
    required: false,
    defaultStages: ['core'],
  },
  cart: {
    name: 'Shopping Cart',
    explanation: 'Shows items users intend to purchase before checkout.',
    required: false,
    defaultStages: ['core'],
  },
  checkout: {
    name: 'Checkout',
    explanation: 'Guides users through the payment process to complete their purchase.',
    required: false,
    defaultStages: ['core'],
  },
  
  // Account Screens
  profile: {
    name: 'Profile',
    explanation: 'Displays user\'s public information, activity, and personal details.',
    required: false,
    defaultStages: ['account'],
  },
  settings: {
    name: 'Settings',
    explanation: 'Allows users to customize app preferences, privacy, and account options.',
    required: true,
    defaultStages: ['account'],
  },
  billing: {
    name: 'Billing & Subscription',
    explanation: 'Manages payment methods, subscription plans, and billing history.',
    required: false,
    defaultStages: ['account'],
  },
  help: {
    name: 'Help & Support',
    explanation: 'Provides FAQs, contact support, and troubleshooting resources.',
    required: false,
    defaultStages: ['account'],
  },
};

// ============================================
// Stage Definitions
// ============================================

const STAGE_DEFINITIONS: Record<string, { name: string; description: string }> = {
  entry: {
    name: 'Entry Point',
    description: 'First impressions and initial engagement',
  },
  setup: {
    name: 'Account Setup',
    description: 'Getting users registered and configured',
  },
  core: {
    name: 'Core Experience',
    description: 'Primary app functionality and value delivery',
  },
  account: {
    name: 'Account Management',
    description: 'User profile, settings, and support',
  },
};

// ============================================
// Flow Templates by App Type
// ============================================

interface FlowTemplate {
  baseScreens: string[];
  featureScreens: Record<AppFeature, string[]>;
  depthAdditions: {
    minimal: string[];
    standard: string[];
    full: string[];
  };
}

const FLOW_TEMPLATES: Record<AppType, FlowTemplate> = {
  fintech: {
    baseScreens: ['splash', 'welcome', 'onboarding', 'signup', 'signin', 'home', 'transactions', 'profile', 'settings'],
    featureScreens: {
      auth: ['signup', 'signin', 'forgotPassword'],
      profiles: ['profileSetup', 'profile'],
      chat: ['messages', 'inbox'],
      payments: ['billing'],
      notifications: ['alerts', 'permissions'],
      search: ['search'],
      bookmarks: ['saved'],
      subscriptions: ['billing'],
      onboarding: ['onboarding', 'permissions'],
      admin: [],
      analytics: [],
      location: ['permissions'],
      camera: ['permissions'],
      'social-sharing': [],
    },
    depthAdditions: {
      minimal: ['splash', 'welcome', 'signin', 'home', 'settings'],
      standard: ['splash', 'welcome', 'onboarding', 'signup', 'signin', 'home', 'transactions', 'profile', 'settings'],
      full: ['splash', 'welcome', 'onboarding', 'signup', 'signin', 'forgotPassword', 'permissions', 'profileSetup', 'home', 'transactions', 'budgets', 'alerts', 'search', 'saved', 'profile', 'settings', 'billing', 'help'],
    },
  },
  
  marketplace: {
    baseScreens: ['splash', 'welcome', 'signup', 'signin', 'home', 'search', 'detail', 'profile', 'settings'],
    featureScreens: {
      auth: ['signup', 'signin'],
      profiles: ['profileSetup', 'profile'],
      chat: ['messages'],
      payments: ['cart', 'checkout', 'billing'],
      notifications: ['alerts', 'permissions'],
      search: ['search'],
      bookmarks: ['saved'],
      subscriptions: [],
      onboarding: ['onboarding'],
      admin: [],
      analytics: [],
      location: ['permissions'],
      camera: ['permissions'],
      'social-sharing': [],
    },
    depthAdditions: {
      minimal: ['splash', 'welcome', 'home', 'search', 'detail', 'settings'],
      standard: ['splash', 'welcome', 'signup', 'signin', 'home', 'search', 'detail', 'cart', 'profile', 'settings'],
      full: ['splash', 'welcome', 'onboarding', 'signup', 'signin', 'permissions', 'profileSetup', 'home', 'discover', 'search', 'detail', 'saved', 'cart', 'checkout', 'messages', 'profile', 'settings', 'billing', 'help'],
    },
  },
  
  social: {
    baseScreens: ['splash', 'welcome', 'signup', 'signin', 'feed', 'search', 'create', 'profile', 'settings'],
    featureScreens: {
      auth: ['signup', 'signin'],
      profiles: ['profileSetup', 'profile'],
      chat: ['messages', 'inbox'],
      payments: [],
      notifications: ['alerts', 'permissions'],
      search: ['search'],
      bookmarks: ['saved'],
      subscriptions: [],
      onboarding: ['onboarding'],
      admin: [],
      analytics: [],
      location: ['permissions'],
      camera: ['permissions'],
      'social-sharing': [],
    },
    depthAdditions: {
      minimal: ['splash', 'welcome', 'feed', 'profile', 'settings'],
      standard: ['splash', 'welcome', 'signup', 'signin', 'feed', 'search', 'create', 'profile', 'settings'],
      full: ['splash', 'welcome', 'onboarding', 'signup', 'signin', 'permissions', 'profileSetup', 'feed', 'discover', 'search', 'detail', 'create', 'saved', 'messages', 'inbox', 'alerts', 'profile', 'settings', 'help'],
    },
  },
  
  wellness: {
    baseScreens: ['splash', 'welcome', 'onboarding', 'signup', 'signin', 'home', 'profile', 'settings'],
    featureScreens: {
      auth: ['signup', 'signin'],
      profiles: ['profileSetup', 'profile'],
      chat: [],
      payments: ['billing'],
      notifications: ['alerts', 'permissions'],
      search: ['search'],
      bookmarks: ['saved'],
      subscriptions: ['billing'],
      onboarding: ['onboarding', 'permissions'],
      admin: [],
      analytics: [],
      location: ['permissions'],
      camera: ['permissions'],
      'social-sharing': [],
    },
    depthAdditions: {
      minimal: ['splash', 'welcome', 'home', 'settings'],
      standard: ['splash', 'welcome', 'onboarding', 'signup', 'signin', 'home', 'profile', 'settings'],
      full: ['splash', 'welcome', 'onboarding', 'signup', 'signin', 'permissions', 'profileSetup', 'home', 'search', 'saved', 'alerts', 'profile', 'settings', 'billing', 'help'],
    },
  },
  
  creator: {
    baseScreens: ['splash', 'welcome', 'signup', 'signin', 'home', 'create', 'profile', 'settings'],
    featureScreens: {
      auth: ['signup', 'signin'],
      profiles: ['profileSetup', 'profile'],
      chat: ['messages'],
      payments: ['billing'],
      notifications: ['alerts', 'permissions'],
      search: ['search'],
      bookmarks: ['saved'],
      subscriptions: ['billing'],
      onboarding: ['onboarding'],
      admin: [],
      analytics: [],
      location: [],
      camera: ['permissions'],
      'social-sharing': [],
    },
    depthAdditions: {
      minimal: ['splash', 'welcome', 'home', 'create', 'settings'],
      standard: ['splash', 'welcome', 'signup', 'signin', 'home', 'create', 'profile', 'settings'],
      full: ['splash', 'welcome', 'onboarding', 'signup', 'signin', 'permissions', 'profileSetup', 'home', 'discover', 'search', 'create', 'saved', 'messages', 'alerts', 'profile', 'settings', 'billing', 'help'],
    },
  },
  
  saas: {
    baseScreens: ['splash', 'welcome', 'signup', 'signin', 'home', 'profile', 'settings'],
    featureScreens: {
      auth: ['signup', 'signin'],
      profiles: ['profileSetup', 'profile'],
      chat: [],
      payments: ['billing'],
      notifications: ['alerts', 'permissions'],
      search: ['search'],
      bookmarks: ['saved'],
      subscriptions: ['billing'],
      onboarding: ['onboarding'],
      admin: [],
      analytics: [],
      location: [],
      camera: [],
      'social-sharing': [],
    },
    depthAdditions: {
      minimal: ['splash', 'welcome', 'signin', 'home', 'settings'],
      standard: ['splash', 'welcome', 'signup', 'signin', 'onboarding', 'home', 'profile', 'settings'],
      full: ['splash', 'welcome', 'onboarding', 'signup', 'signin', 'permissions', 'profileSetup', 'home', 'search', 'saved', 'alerts', 'profile', 'settings', 'billing', 'help'],
    },
  },
  
  ecommerce: {
    baseScreens: ['splash', 'welcome', 'home', 'search', 'detail', 'cart', 'checkout', 'settings'],
    featureScreens: {
      auth: ['signup', 'signin'],
      profiles: ['profileSetup', 'profile'],
      chat: [],
      payments: ['cart', 'checkout', 'billing'],
      notifications: ['alerts', 'permissions'],
      search: ['search'],
      bookmarks: ['saved'],
      subscriptions: [],
      onboarding: [],
      admin: [],
      analytics: [],
      location: ['permissions'],
      camera: [],
      'social-sharing': [],
    },
    depthAdditions: {
      minimal: ['splash', 'home', 'search', 'detail', 'cart', 'settings'],
      standard: ['splash', 'welcome', 'home', 'search', 'detail', 'cart', 'checkout', 'profile', 'settings'],
      full: ['splash', 'welcome', 'home', 'discover', 'search', 'detail', 'saved', 'cart', 'checkout', 'profile', 'settings', 'billing', 'help'],
    },
  },
  
  education: {
    baseScreens: ['splash', 'welcome', 'onboarding', 'signup', 'signin', 'home', 'profile', 'settings'],
    featureScreens: {
      auth: ['signup', 'signin'],
      profiles: ['profileSetup', 'profile'],
      chat: [],
      payments: ['billing'],
      notifications: ['alerts', 'permissions'],
      search: ['search'],
      bookmarks: ['saved'],
      subscriptions: ['billing'],
      onboarding: ['onboarding'],
      admin: [],
      analytics: [],
      location: [],
      camera: [],
      'social-sharing': [],
    },
    depthAdditions: {
      minimal: ['splash', 'welcome', 'home', 'settings'],
      standard: ['splash', 'welcome', 'onboarding', 'signup', 'signin', 'home', 'profile', 'settings'],
      full: ['splash', 'welcome', 'onboarding', 'signup', 'signin', 'permissions', 'profileSetup', 'home', 'search', 'saved', 'alerts', 'profile', 'settings', 'billing', 'help'],
    },
  },
  
  productivity: {
    baseScreens: ['splash', 'welcome', 'signup', 'signin', 'home', 'create', 'settings'],
    featureScreens: {
      auth: ['signup', 'signin'],
      profiles: ['profileSetup', 'profile'],
      chat: [],
      payments: ['billing'],
      notifications: ['alerts', 'permissions'],
      search: ['search'],
      bookmarks: ['saved'],
      subscriptions: ['billing'],
      onboarding: ['onboarding'],
      admin: [],
      analytics: [],
      location: [],
      camera: [],
      'social-sharing': [],
    },
    depthAdditions: {
      minimal: ['splash', 'welcome', 'home', 'create', 'settings'],
      standard: ['splash', 'welcome', 'signup', 'signin', 'home', 'create', 'profile', 'settings'],
      full: ['splash', 'welcome', 'onboarding', 'signup', 'signin', 'permissions', 'profileSetup', 'home', 'search', 'saved', 'alerts', 'create', 'profile', 'settings', 'billing', 'help'],
    },
  },
  
  healthcare: {
    baseScreens: ['splash', 'welcome', 'onboarding', 'signup', 'signin', 'home', 'profile', 'settings'],
    featureScreens: {
      auth: ['signup', 'signin'],
      profiles: ['profileSetup', 'profile'],
      chat: ['messages'],
      payments: ['billing'],
      notifications: ['alerts', 'permissions'],
      search: ['search'],
      bookmarks: ['saved'],
      subscriptions: ['billing'],
      onboarding: ['onboarding', 'permissions'],
      admin: [],
      analytics: [],
      location: ['permissions'],
      camera: ['permissions'],
      'social-sharing': [],
    },
    depthAdditions: {
      minimal: ['splash', 'welcome', 'home', 'settings'],
      standard: ['splash', 'welcome', 'onboarding', 'signup', 'signin', 'home', 'profile', 'settings'],
      full: ['splash', 'welcome', 'onboarding', 'signup', 'signin', 'permissions', 'profileSetup', 'home', 'search', 'saved', 'alerts', 'messages', 'profile', 'settings', 'billing', 'help'],
    },
  },
  
  travel: {
    baseScreens: ['splash', 'welcome', 'home', 'search', 'detail', 'profile', 'settings'],
    featureScreens: {
      auth: ['signup', 'signin'],
      profiles: ['profileSetup', 'profile'],
      chat: [],
      payments: ['billing'],
      notifications: ['alerts', 'permissions'],
      search: ['search'],
      bookmarks: ['saved'],
      subscriptions: [],
      onboarding: [],
      admin: [],
      analytics: [],
      location: ['permissions'],
      camera: ['permissions'],
      'social-sharing': [],
    },
    depthAdditions: {
      minimal: ['splash', 'home', 'search', 'detail', 'settings'],
      standard: ['splash', 'welcome', 'home', 'search', 'detail', 'saved', 'profile', 'settings'],
      full: ['splash', 'welcome', 'home', 'discover', 'search', 'detail', 'saved', 'alerts', 'profile', 'settings', 'billing', 'help'],
    },
  },
  
  'food-delivery': {
    baseScreens: ['splash', 'welcome', 'home', 'search', 'detail', 'cart', 'checkout', 'settings'],
    featureScreens: {
      auth: ['signup', 'signin'],
      profiles: ['profileSetup', 'profile'],
      chat: ['messages'],
      payments: ['cart', 'checkout', 'billing'],
      notifications: ['alerts', 'permissions'],
      search: ['search'],
      bookmarks: ['saved'],
      subscriptions: [],
      onboarding: [],
      admin: [],
      analytics: [],
      location: ['permissions'],
      camera: [],
      'social-sharing': [],
    },
    depthAdditions: {
      minimal: ['splash', 'home', 'search', 'detail', 'cart', 'settings'],
      standard: ['splash', 'welcome', 'home', 'search', 'detail', 'cart', 'checkout', 'profile', 'settings'],
      full: ['splash', 'welcome', 'home', 'search', 'detail', 'saved', 'cart', 'checkout', 'messages', 'alerts', 'profile', 'settings', 'billing', 'help'],
    },
  },
  
  dating: {
    baseScreens: ['splash', 'welcome', 'onboarding', 'signup', 'signin', 'home', 'profile', 'settings'],
    featureScreens: {
      auth: ['signup', 'signin'],
      profiles: ['profileSetup', 'profile'],
      chat: ['messages'],
      payments: ['billing'],
      notifications: ['alerts', 'permissions'],
      search: ['search'],
      bookmarks: ['saved'],
      subscriptions: ['billing'],
      onboarding: ['onboarding', 'permissions'],
      admin: [],
      analytics: [],
      location: ['permissions'],
      camera: ['permissions'],
      'social-sharing': [],
    },
    depthAdditions: {
      minimal: ['splash', 'welcome', 'home', 'settings'],
      standard: ['splash', 'welcome', 'onboarding', 'signup', 'signin', 'home', 'profile', 'settings'],
      full: ['splash', 'welcome', 'onboarding', 'signup', 'signin', 'permissions', 'profileSetup', 'home', 'search', 'saved', 'messages', 'alerts', 'profile', 'settings', 'billing', 'help'],
    },
  },
  
  gaming: {
    baseScreens: ['splash', 'welcome', 'home', 'profile', 'settings'],
    featureScreens: {
      auth: ['signup', 'signin'],
      profiles: ['profileSetup', 'profile'],
      chat: ['messages'],
      payments: ['billing'],
      notifications: ['alerts', 'permissions'],
      search: ['search'],
      bookmarks: ['saved'],
      subscriptions: ['billing'],
      onboarding: ['onboarding'],
      admin: [],
      analytics: [],
      location: [],
      camera: [],
      'social-sharing': [],
    },
    depthAdditions: {
      minimal: ['splash', 'welcome', 'home', 'settings'],
      standard: ['splash', 'welcome', 'signup', 'signin', 'home', 'profile', 'settings'],
      full: ['splash', 'welcome', 'onboarding', 'signup', 'signin', 'permissions', 'profileSetup', 'home', 'search', 'saved', 'messages', 'alerts', 'profile', 'settings', 'billing', 'help'],
    },
  },
  
  'news-media': {
    baseScreens: ['splash', 'welcome', 'home', 'search', 'detail', 'profile', 'settings'],
    featureScreens: {
      auth: ['signup', 'signin'],
      profiles: ['profileSetup', 'profile'],
      chat: [],
      payments: ['billing'],
      notifications: ['alerts', 'permissions'],
      search: ['search'],
      bookmarks: ['saved'],
      subscriptions: ['billing'],
      onboarding: [],
      admin: [],
      analytics: [],
      location: [],
      camera: [],
      'social-sharing': [],
    },
    depthAdditions: {
      minimal: ['splash', 'home', 'search', 'detail', 'settings'],
      standard: ['splash', 'welcome', 'home', 'search', 'detail', 'saved', 'profile', 'settings'],
      full: ['splash', 'welcome', 'home', 'discover', 'search', 'detail', 'saved', 'alerts', 'profile', 'settings', 'billing', 'help'],
    },
  },
  
  custom: {
    baseScreens: ['splash', 'welcome', 'signup', 'signin', 'home', 'profile', 'settings'],
    featureScreens: {
      auth: ['signup', 'signin'],
      profiles: ['profileSetup', 'profile'],
      chat: ['messages'],
      payments: ['billing'],
      notifications: ['alerts', 'permissions'],
      search: ['search'],
      bookmarks: ['saved'],
      subscriptions: ['billing'],
      onboarding: ['onboarding'],
      admin: [],
      analytics: [],
      location: ['permissions'],
      camera: ['permissions'],
      'social-sharing': [],
    },
    depthAdditions: {
      minimal: ['splash', 'welcome', 'home', 'settings'],
      standard: ['splash', 'welcome', 'signup', 'signin', 'home', 'profile', 'settings'],
      full: ['splash', 'welcome', 'onboarding', 'signup', 'signin', 'permissions', 'profileSetup', 'home', 'search', 'saved', 'alerts', 'messages', 'profile', 'settings', 'billing', 'help'],
    },
  },
};

// ============================================
// Flow Generator Logic
// ============================================

export function generateAppFlow(
  appType: AppType,
  depth: FlowDepth,
  features: AppFeature[]
): GeneratedFlow {
  const template = FLOW_TEMPLATES[appType];
  
  // Start with depth-based screens
  let selectedScreens = [...template.depthAdditions[depth]];
  
  // Add feature-specific screens
  features.forEach((feature) => {
    const featureScreens = template.featureScreens[feature];
    if (featureScreens) {
      selectedScreens = [...new Set([...selectedScreens, ...featureScreens])];
    }
  });
  
  // Remove duplicates while preserving order
  selectedScreens = [...new Set(selectedScreens)];
  
  // Build stages
  const stages: FlowStage[] = Object.entries(STAGE_DEFINITIONS).map(([id, def], index) => ({
    id,
    name: def.name,
    description: def.description,
    order: index + 1,
  }));
  
  // Build screens with proper stage assignment
  const screens: FlowScreen[] = selectedScreens.map((screenKey, index) => {
    const definition = SCREEN_LIBRARY[screenKey];
    if (!definition) return null;
    
    // Determine which stage this screen belongs to
    const stageId = definition.defaultStages[0] || 'core';
    
    return {
      id: uuidv4(),
      name: definition.name,
      stageId,
      required: definition.required,
      explanation: definition.explanation,
      order: index + 1,
      isVisible: true,
    };
  }).filter(Boolean) as FlowScreen[];
  
  return {
    id: uuidv4(),
    appType,
    depth,
    features,
    stages,
    screens,
    generatedAt: new Date().toISOString(),
  };
}

// ============================================
// Helper Functions
// ============================================

export function getAppTypeLabel(type: AppType): string {
  const labels: Record<AppType, string> = {
    fintech: 'Fintech & Banking',
    marketplace: 'Marketplace',
    social: 'Social Network',
    wellness: 'Health & Wellness',
    creator: 'Creator Platform',
    saas: 'SaaS Product',
    ecommerce: 'E-commerce',
    education: 'Education',
    productivity: 'Productivity',
    healthcare: 'Healthcare',
    travel: 'Travel',
    'food-delivery': 'Food Delivery',
    dating: 'Dating',
    gaming: 'Gaming',
    'news-media': 'News & Media',
    custom: 'Custom / Other',
  };
  return labels[type];
}

export function getFeatureLabel(feature: AppFeature): string {
  const labels: Record<AppFeature, string> = {
    auth: 'User Authentication',
    profiles: 'User Profiles',
    chat: 'Chat / Messaging',
    payments: 'Payments & Billing',
    notifications: 'Push Notifications',
    search: 'Search',
    bookmarks: 'Bookmarks / Saved Items',
    subscriptions: 'Subscriptions',
    onboarding: 'Onboarding Flow',
    admin: 'Admin Tools',
    analytics: 'Analytics',
    location: 'Location Services',
    camera: 'Camera Access',
    'social-sharing': 'Social Sharing',
  };
  return labels[feature];
}

export function getDepthLabel(depth: FlowDepth): string {
  const labels: Record<FlowDepth, string> = {
    minimal: 'Minimal MVP Flow',
    standard: 'Recommended Standard Flow',
    full: 'Full Product Flow',
  };
  return labels[depth];
}

export function getDepthDescription(depth: FlowDepth): string {
  const descriptions: Record<FlowDepth, string> = {
    minimal: 'Essential screens only. Perfect for validating your idea quickly.',
    standard: 'Balanced flow with core features. Best starting point for most apps.',
    full: 'Comprehensive flow with all common screens. Ideal for mature products.',
  };
  return descriptions[depth];
}
