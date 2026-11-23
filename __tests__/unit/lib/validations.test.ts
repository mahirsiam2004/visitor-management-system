import { describe, it, expect } from 'vitest'
import {
  signUpSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  createGuestPassSchema,
  checkInGuestSchema,
  checkOutGuestSchema,
  revokePassSchema,
  updateProfileSchema,
  changePasswordSchema,
  manualTokenSchema,
  companionSchema,
} from '@/lib/validations/schemas'

describe('Validation Schemas', () => {
  describe('Bangladesh Phone Validation & Normalization', () => {
    it('accepts valid 11-digit BD number and normalizes with +88', () => {
      const result = signUpSchema.safeParse({
        fullName: 'Mahir Siam',
        email: 'mahir@example.com',
        phoneNumber: '01712345678',
        apartmentNumber: 'A-101',
        password: 'Password123',
        confirmPassword: 'Password123',
      })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.phoneNumber).toBe('+8801712345678')
      }
    })

    it('accepts valid +8801... number format', () => {
      const result = signUpSchema.safeParse({
        fullName: 'Mahir Siam',
        email: 'mahir@example.com',
        phoneNumber: '+8801812345678',
        apartmentNumber: 'B-204',
        password: 'Password123',
        confirmPassword: 'Password123',
      })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.phoneNumber).toBe('+8801812345678')
      }
    })

    it('strips dashes and spaces from valid BD number', () => {
      const result = signUpSchema.safeParse({
        fullName: 'Mahir Siam',
        email: 'mahir@example.com',
        phoneNumber: '019-1234 5678',
        apartmentNumber: 'C-302',
        password: 'Password123',
        confirmPassword: 'Password123',
      })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.phoneNumber).toBe('+8801912345678')
      }
    })

    it('rejects invalid BD phone prefixes (e.g. 010, 011, 012)', () => {
      const result = signUpSchema.safeParse({
        fullName: 'Mahir Siam',
        email: 'mahir@example.com',
        phoneNumber: '01012345678',
        apartmentNumber: 'A-101',
        password: 'Password123',
        confirmPassword: 'Password123',
      })
      expect(result.success).toBe(false)
    })

    it('rejects phone numbers with too few or too many digits', () => {
      const result = signUpSchema.safeParse({
        fullName: 'Mahir Siam',
        email: 'mahir@example.com',
        phoneNumber: '017123456',
        apartmentNumber: 'A-101',
        password: 'Password123',
        confirmPassword: 'Password123',
      })
      expect(result.success).toBe(false)
    })
  })

  describe('Apartment Format Validation', () => {
    it('validates standard apartment patterns (e.g., A-101, B-204A)', () => {
      const valid = ['A-101', 'b-204', 'C-1205', 'D-3B']
      valid.forEach((apt) => {
        const result = signUpSchema.safeParse({
          fullName: 'Test User',
          email: 'test@example.com',
          phoneNumber: '01712345678',
          apartmentNumber: apt,
          password: 'Password123',
          confirmPassword: 'Password123',
        })
        expect(result.success).toBe(true)
        if (result.success) {
          expect(result.data.apartmentNumber).toBe(apt.trim().toUpperCase())
        }
      })
    })

    it('rejects invalid apartment format without hyphen or wrong characters', () => {
      const invalid = ['101', 'Flat 4B', 'A101', '12-A']
      invalid.forEach((apt) => {
        const result = signUpSchema.safeParse({
          fullName: 'Test User',
          email: 'test@example.com',
          phoneNumber: '01712345678',
          apartmentNumber: apt,
          password: 'Password123',
          confirmPassword: 'Password123',
        })
        expect(result.success).toBe(false)
      })
    })
  })

  describe('SignUpSchema & Password Rules', () => {
    it('requires password to contain uppercase, lowercase, and digit with at least 8 chars', () => {
      const testCases = [
        { pass: 'short1A', valid: false }, // < 8 chars
        { pass: 'alllowercase1', valid: false }, // missing uppercase
        { pass: 'ALLUPPERCASE1', valid: false }, // missing lowercase
        { pass: 'NoDigitsAtAll!', valid: false }, // missing digit
        { pass: 'ValidPass123', valid: true },
      ]

      testCases.forEach(({ pass, valid }) => {
        const result = signUpSchema.safeParse({
          fullName: 'Test User',
          email: 'test@example.com',
          phoneNumber: '01712345678',
          apartmentNumber: 'A-101',
          password: pass,
          confirmPassword: pass,
        })
        expect(result.success).toBe(valid)
      })
    })

    it('rejects signup when password and confirmPassword do not match', () => {
      const result = signUpSchema.safeParse({
        fullName: 'Test User',
        email: 'test@example.com',
        phoneNumber: '01712345678',
        apartmentNumber: 'A-101',
        password: 'Password123',
        confirmPassword: 'DifferentPassword123',
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Passwords do not match')
      }
    })
  })

  describe('LoginSchema & Password Recovery', () => {
    it('validates correct email and password for login', () => {
      const valid = loginSchema.safeParse({
        email: 'user@example.com',
        password: 'password',
        rememberMe: true,
      })
      expect(valid.success).toBe(true)

      const invalidEmail = loginSchema.safeParse({
        email: 'not-an-email',
        password: 'password',
      })
      expect(invalidEmail.success).toBe(false)
    })

    it('validates forgotPasswordSchema requires email', () => {
      expect(forgotPasswordSchema.safeParse({ email: 'user@test.com' }).success).toBe(true)
      expect(forgotPasswordSchema.safeParse({ email: 'invalid' }).success).toBe(false)
    })

    it('validates resetPasswordSchema enforces password rules and confirmation match', () => {
      const valid = resetPasswordSchema.safeParse({
        password: 'NewPassword123',
        confirmPassword: 'NewPassword123',
      })
      expect(valid.success).toBe(true)

      const mismatch = resetPasswordSchema.safeParse({
        password: 'NewPassword123',
        confirmPassword: 'WrongPassword123',
      })
      expect(mismatch.success).toBe(false)
    })
  })

  describe('Companion Schema', () => {
    it('validates companion name, relation, and default minor flag', () => {
      const result = companionSchema.safeParse({
        full_name: 'John Doe Jr.',
        relation: 'Son',
      })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.is_minor).toBe(false)
      }
    })

    it('rejects companion with empty relation or short name', () => {
      expect(companionSchema.safeParse({ full_name: 'J', relation: 'Friend' }).success).toBe(false)
      expect(companionSchema.safeParse({ full_name: 'John Doe', relation: '' }).success).toBe(false)
    })
  })

  describe('Guest Pass Schemas', () => {
    it('validates createGuestPassSchema with future or today date', () => {
      // Future date guaranteed to pass
      const futureDate = new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10)
      const validPass = {
        guestName: 'Rahim Uddin',
        guestPhone: '01812345678',
        visitDate: futureDate,
        visitTime: '14:30',
        durationHours: 4,
        purpose: 'Family visit',
        allowedPersons: 2,
        companions: [
          { full_name: 'Karim Uddin', relation: 'Brother', is_minor: false },
        ],
      }
      const result = createGuestPassSchema.safeParse(validPass)
      expect(result.success).toBe(true)
    })

    it('rejects past dates for guest pass', () => {
      const pastPass = {
        guestName: 'Rahim Uddin',
        visitDate: '2020-01-01',
        visitTime: '10:00',
        durationHours: 2,
        purpose: 'Meeting',
      }
      const result = createGuestPassSchema.safeParse(pastPass)
      expect(result.success).toBe(false)
    })

    it('enforces duration bounds (1 to 24 hours)', () => {
      const futureDate = new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10)
      const base = {
        guestName: 'Rahim Uddin',
        visitDate: futureDate,
        visitTime: '10:00',
        purpose: 'Meeting',
      }
      expect(createGuestPassSchema.safeParse({ ...base, durationHours: 0 }).success).toBe(false)
      expect(createGuestPassSchema.safeParse({ ...base, durationHours: 25 }).success).toBe(false)
      expect(createGuestPassSchema.safeParse({ ...base, durationHours: 24 }).success).toBe(true)
    })
  })

  describe('Check-In / Check-Out / Revoke / Profile Schemas', () => {
    it('validates checkInGuestSchema defaults and enum options', () => {
      const result = checkInGuestSchema.safeParse({
        token: 'test-token-1234',
      })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.idType).toBe('known_to_resident')
        expect(result.data.identityVerified).toBe(true)
        expect(result.data.personsAdmitted).toBe(1)
        expect(result.data.allowEarly).toBe(true)
      }
    })

    it('validates checkOutGuestSchema requires a valid UUID', () => {
      expect(checkOutGuestSchema.safeParse({ entryLogId: 'not-a-uuid' }).success).toBe(false)
      expect(
        checkOutGuestSchema.safeParse({ entryLogId: '123e4567-e89b-12d3-a456-426614174000' }).success
      ).toBe(true)
    })

    it('validates revokePassSchema requires a valid UUID passId', () => {
      expect(revokePassSchema.safeParse({ passId: 'invalid-id' }).success).toBe(false)
      expect(
        revokePassSchema.safeParse({
          passId: '123e4567-e89b-12d3-a456-426614174000',
          reason: 'Cancelled by host',
        }).success
      ).toBe(true)
    })

    it('validates updateProfileSchema normalizes phone number if present', () => {
      const res = updateProfileSchema.safeParse({
        fullName: 'Updated Name',
        phoneNumber: '01512345678',
        apartmentNumber: 'B-303',
      })
      expect(res.success).toBe(true)
      if (res.success) {
        expect(res.data.phoneNumber).toBe('+8801512345678')
        expect(res.data.apartmentNumber).toBe('B-303')
      }

      // Invalid phone in updateProfile triggers error branch
      const invalidPhone = updateProfileSchema.safeParse({
        phoneNumber: 'not-a-phone',
      })
      expect(invalidPhone.success).toBe(false)

      // Empty phone string transforms to undefined
      const emptyPhone = updateProfileSchema.safeParse({
        phoneNumber: '',
      })
      expect(emptyPhone.success).toBe(true)
      if (emptyPhone.success) {
        expect(emptyPhone.data.phoneNumber).toBeUndefined()
      }
    })

    it('rejects invalid guestPhone in createGuestPassSchema', () => {
      const futureDate = new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10)
      const res = createGuestPassSchema.safeParse({
        guestName: 'Rahim',
        guestPhone: 'invalid-phone-num',
        visitDate: futureDate,
        visitTime: '10:00',
        durationHours: 2,
        purpose: 'Meeting',
      })
      expect(res.success).toBe(false)
    })

    it('validates changePasswordSchema requires password matching and regex', () => {
      expect(
        changePasswordSchema.safeParse({
          currentPassword: 'OldPassword1',
          newPassword: 'NewSecurePassword123',
          confirmNewPassword: 'NewSecurePassword123',
        }).success
      ).toBe(true)
    })

    it('validates manualTokenSchema requires non-empty token', () => {
      expect(manualTokenSchema.safeParse({ token: '' }).success).toBe(false)
      expect(manualTokenSchema.safeParse({ token: '654321' }).success).toBe(true)
    })
  })
})
