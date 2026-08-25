import { ENV } from '../config/env';

export interface User {
  email: string;
  password: string;
  description: string;
}

export const VALID_ADMIN: User = {
  email: ENV.adminUsername,
  password: ENV.adminPassword,
  description: 'valid admin account',
};

export const INVALID_USERS: User[] = [
  {
    email: 'wrong.user@example.com',
    password: ENV.adminPassword,
    description: 'unregistered email with a valid password',
  },
  {
    email: ENV.adminUsername,
    password: 'wrong-password-123',
    description: 'valid email with a wrong password',
  },
  {
    email: 'nobody@example.com',
    password: 'nobody-123',
    description: 'both email and password wrong',
  },
];

export const EMPTY_FIELD_CASES = [
  { email: '', password: ENV.adminPassword, description: 'empty email' },
  { email: ENV.adminUsername, password: '', description: 'empty password' },
  { email: '', password: '', description: 'both fields empty' },
];

export const MALFORMED_EMAILS = ['admin', 'admin@', '@example.com', 'admin example.com'];

/** Error banner Perfex renders for rejected credentials. */
export const LOGIN_ERROR_MESSAGE = 'Invalid email or password';
