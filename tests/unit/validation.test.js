import { describe, expect, it } from 'vitest';
import {
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validateOptionalUrl,
  validatePassword,
} from '../../src/utils/validation';

describe('validation utilities', () => {
  it('validates email addresses', () => {
    expect(validateEmail('')).toBe('Email address is required.');
    expect(validateEmail('not-an-email')).toBe('Please enter a valid email address.');
    expect(validateEmail('student@university.edu')).toBeNull();
  });

  it('validates password strength', () => {
    expect(validatePassword('')).toBe('Password is required.');
    expect(validatePassword('short1')).toBe('Password must be at least 8 characters long.');
    expect(validatePassword('onlyletters')).toBe(
      'Password must contain at least one letter and one number.'
    );
    expect(validatePassword('12345678')).toBe(
      'Password must contain at least one letter and one number.'
    );
    expect(validatePassword('StudyPass1')).toBeNull();
  });

  it('validates password confirmation', () => {
    expect(validateConfirmPassword('StudyPass1', '')).toBe('Please confirm your password.');
    expect(validateConfirmPassword('StudyPass1', 'Mismatch1')).toBe('Passwords do not match.');
    expect(validateConfirmPassword('StudyPass1', 'StudyPass1')).toBeNull();
  });

  it('validates full name', () => {
    expect(validateFullName('   ')).toBe('Full name is required.');
    expect(validateFullName('A')).toBe('Full name must be at least 2 characters long.');
    expect(validateFullName('Ada Lovelace')).toBeNull();
  });

  it('validates optional avatar URLs', () => {
    expect(validateOptionalUrl('')).toBeNull();
    expect(validateOptionalUrl('not-a-url')).toBe('Please enter a valid URL.');
    expect(validateOptionalUrl('ftp://example.com/a.png')).toBe(
      'URL must start with http:// or https://.'
    );
    expect(validateOptionalUrl('https://example.com/avatar.png')).toBeNull();
  });
});
