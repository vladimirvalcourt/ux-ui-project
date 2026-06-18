import { v4 as uuidv4 } from 'uuid';
import type { AppType, FlowDepth, AppFeature, GeneratedFlow, FlowStage, FlowScreen } from '../../store/types';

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
    explanation: 'Branded loading screen shown on app launch.',
    required: true,
    defaultStages: ['entry'],
  },
  welcome: {
    name: 'Welcome Screen',
    explanation: "Introduces your app's core value to new users.",
    required: true,
    defaultStages: ['entry'],
  },
  
  // Setup Screens
  onboarding: {
    name: 'Onboarding',
    explanation: 'Walkthrough of key features for first-time users.',
    required: false,
    defaultStages: ['setup'],
  },
  signup: {
    name: 'Sign Up',
    explanation: 'Create an account via email, phone, or social login.',
    required: false,
    defaultStages: ['setup'],
  },
  signin: {
    name: 'Sign In',
    explanation: 'Secure login for returning users.',
    required: false,
    defaultStages: ['setup'],
  },
  forgotPassword: {
    name: 'Forgot Password',
    explanation: 'Password recovery flow.',
    required: false,
    defaultStages: ['setup'],
  },
  permissions: {
    name: 'Permissions Request',
    explanation: 'Request access to notifications, location, camera, etc.',
    required: false,
    defaultStages: ['setup'],
  },
  profileSetup: {
    name: 'Profile Setup',
    explanation: 'Collect essential user details during onboarding.',
    required: false,
    defaultStages: ['setup'],
  },
  accountConnect: {
    name: 'Account Connection',
    explanation: 'Link external accounts (banking, social media) for enhanced features.',
    required: false,
    defaultStages: ['setup'],
  },
  
  // Core Experience Screens
  home: {
    name: 'Home / Dashboard',
    explanation: 'Main hub with personalized content and key actions.',
    required: true,
    defaultStages: ['core'],
  },
  discover: {
    name: 'Discover / Browse',
    explanation: 'Explore curated content, products, or people.',
    required: false,
    defaultStages: ['core'],
  },
  search: {
    name: 'Search',
    explanation: 'Find specific items or content quickly.',
    required: false,
    defaultStages: ['core'],
  },
  feed: {
    name: 'Feed',
    explanation: 'Scrollable stream of posts, updates, or activity.',
    required: false,
    defaultStages: ['core'],
  },
  detail: {
    name: 'Detail View',
    explanation: 'Full information about a selected item or content piece.',
    required: false,
    defaultStages: ['core'],
  },
  create: {
    name: 'Create / Compose',
    explanation: 'Add new content, posts, or items.',
    required: false,
    defaultStages: ['core'],
  },
  transactions: {
    name: 'Transactions',
    explanation: 'View payment history and financial activity.',
    required: false,
    defaultStages: ['core'],
  },
  budgets: {
    name: 'Budgets',
    explanation: 'Track spending limits and financial goals.',
    required: false,
    defaultStages: ['core'],
  },
  alerts: {
    name: 'Alerts & Notifications',
    explanation: 'Important alerts, reminders, and system messages.',
    required: false,
    defaultStages: ['core'],
  },
  messages: {
    name: 'Messages / Chat',
    explanation: 'Direct messaging between users.',
    required: false,
    defaultStages: ['core'],
  },
  inbox: {
    name: 'Inbox',
    explanation: 'Central hub for all incoming communications.',
    required: false,
    defaultStages: ['core'],
  },
  saved: {
    name: 'Saved / Bookmarks',
    explanation: 'Items saved for later reference.',
    required: false,
    defaultStages: ['core'],
  },
  cart: {
    name: 'Shopping Cart',
    explanation: 'Review items before checkout.',
    required: false,
    defaultStages: ['core'],
  },
  checkout: {
    name: 'Checkout',
    explanation: 'Complete purchase with payment and shipping details.',
    required: false,
    defaultStages: ['core'],
  },
  
  // Account Screens
  profile: {
    name: 'Profile',
    explanation: "User's public info, activity, and personal details.",
    required: false,
    defaultStages: ['account'],
  },
  settings: {
    name: 'Settings',
    explanation: 'App preferences, privacy controls, and account options.',
    required: true,
    defaultStages: ['account'],
  },
  billing: {
    name: 'Billing & Subscription',
    explanation: 'Manage payment methods and subscription plans.',
    required: false,
    defaultStages: ['account'],
  },
  help: {
    name: 'Help & Support',
    explanation: 'FAQs, contact support, and troubleshooting resources.',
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
