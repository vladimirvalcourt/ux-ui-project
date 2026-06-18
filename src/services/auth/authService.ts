import type { User, LoginCredentials, RegisterCredentials, AuthResponse } from '../../store/types';
import { v4 as uuidv4 } from 'uuid';

/**
 * Authentication Service
 * Handles user authentication with mock implementation for demonstration
 * In production, replace with real API calls to your backend
 */

const AUTH_STORAGE_KEY = 'screenshot-studio-auth';
const USERS_STORAGE_KEY = 'screenshot-studio-users';

// Mock user database (in production, this would be your backend)
interface StoredUser extends User {
  passwordHash: string; // In production, never store plain passwords!
}

/**
 * Simple hash function for demo purposes
 * WARNING: In production, use proper password hashing (bcrypt, argon2, etc.)
 */
function hashPassword(password: string): string {
  // This is a DEMO-only hash. Use bcrypt/argon2 in production!
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return hash.toString(16);
}

/**
 * Load authenticated user from localStorage
 */
export function loadAuthState(): { user: User | null; token: string | null } {
  try {
    const data = localStorage.getItem(AUTH_STORAGE_KEY);
    if (data) {
      const { user, token } = JSON.parse(data);
      return { user, token };
    }
  } catch (error) {
    console.error('Failed to load auth state:', error);
  }
  return { user: null, token: null };
}

/**
 * Save authentication state to localStorage
 */
export function saveAuthState(user: User | null, token: string | null): void {
  try {
    if (user && token) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ user, token }));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch (error) {
    console.error('Failed to save auth state:', error);
  }
}

/**
 * Get all registered users (mock database)
 */
function getUsers(): StoredUser[] {
  try {
    const data = localStorage.getItem(USERS_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to load users:', error);
    return [];
  }
}

/**
 * Save users to mock database
 */
function saveUsers(users: StoredUser[]): void {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch (error) {
    console.error('Failed to save users:', error);
  }
}

/**
 * Validate email format
 */
export function validateEmail(email: string): { isValid: boolean; error?: string } {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!email || email.trim().length === 0) {
    return { isValid: false, error: 'Email is required' };
  }
  
  if (!emailRegex.test(email)) {
    return { isValid: false, error: 'Please enter a valid email address' };
  }
  
  return { isValid: true };
}

/**
 * Validate password strength
 */
export function validatePassword(password: string): { isValid: boolean; error?: string } {
  if (!password || password.length === 0) {
    return { isValid: false, error: 'Password is required' };
  }
  
  if (password.length < 8) {
    return { isValid: false, error: 'Password must be at least 8 characters' };
  }
  
  if (password.length > 128) {
    return { isValid: false, error: 'Password must be less than 128 characters' };
  }
  
  // Check for at least one number and one letter
  const hasNumber = /\d/.test(password);
  const hasLetter = /[a-zA-Z]/.test(password);
  
  if (!hasNumber || !hasLetter) {
    return { isValid: false, error: 'Password must contain both letters and numbers' };
  }
  
  return { isValid: true };
}

/**
 * Login with email and password
 */
export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
  const { email, password } = credentials;
  
  // Validate inputs
  const emailValidation = validateEmail(email);
  if (!emailValidation.isValid) {
    return { success: false, error: emailValidation.error };
  }
  
  const passwordValidation = validatePassword(password);
  if (!passwordValidation.isValid) {
    return { success: false, error: passwordValidation.error };
  }
  
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // Find user in mock database
  const users = getUsers();
  const storedUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  
  if (!storedUser) {
    return { 
      success: false, 
      error: 'Invalid email or password. Please check your credentials.' 
    };
  }
  
  // Verify password
  const passwordHash = hashPassword(password);
  if (storedUser.passwordHash !== passwordHash) {
    return { 
      success: false, 
      error: 'Invalid email or password. Please check your credentials.' 
    };
  }
  
  // Generate JWT-like token (mock)
  const token = `${uuidv4()}.${uuidv4()}`;
  
  // Create user object (without password)
  const user: User = {
    id: storedUser.id,
    email: storedUser.email,
    name: storedUser.name,
    createdAt: storedUser.createdAt,
  };
  
  // Save auth state
  saveAuthState(user, token);
  
  return { success: true, user, token };
}

/**
 * Register a new user
 */
export async function register(credentials: RegisterCredentials): Promise<AuthResponse> {
  const { email, password, name } = credentials;
  
  // Validate inputs
  const emailValidation = validateEmail(email);
  if (!emailValidation.isValid) {
    return { success: false, error: emailValidation.error };
  }
  
  const passwordValidation = validatePassword(password);
  if (!passwordValidation.isValid) {
    return { success: false, error: passwordValidation.error };
  }
  
  if (!name || name.trim().length === 0) {
    return { success: false, error: 'Name is required' };
  }
  
  if (name.trim().length > 100) {
    return { success: false, error: 'Name must be less than 100 characters' };
  }
  
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Check if user already exists
  const users = getUsers();
  const existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  
  if (existingUser) {
    return { 
      success: false, 
      error: 'An account with this email already exists. Please log in instead.' 
    };
  }
  
  // Create new user
  const newUser: StoredUser = {
    id: uuidv4(),
    email: email.toLowerCase().trim(),
    name: name.trim(),
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  
  // Save to mock database
  users.push(newUser);
  saveUsers(users);
  
  // Generate token
  const token = `${uuidv4()}.${uuidv4()}`;
  
  // Create user object (without password)
  const user: User = {
    id: newUser.id,
    email: newUser.email,
    name: newUser.name,
    createdAt: newUser.createdAt,
  };
  
  // Save auth state
  saveAuthState(user, token);
  
  return { success: true, user, token };
}

/**
 * Logout current user
 */
export function logout(): void {
  saveAuthState(null, null);
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  const { user, token } = loadAuthState();
  return !!(user && token);
}

/**
 * Get current user
 */
export function getCurrentUser(): User | null {
  const { user } = loadAuthState();
  return user;
}

/**
 * Verify token (mock implementation)
 * In production, verify JWT with your backend
 */
export async function verifyToken(token: string): Promise<boolean> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));
  
  // Mock verification - in production, call your backend API
  return Boolean(token && token.split('.').length === 2 && token.length > 20);
}
