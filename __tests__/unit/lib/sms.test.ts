import { describe, it, expect, vi } from 'vitest'
import { MockSmsProvider } from '@/lib/sms/providers/mock'

describe('SMS Providers (MockSmsProvider)', () => {
  it('logs sent message and returns success with a messageId', async () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    const provider = new MockSmsProvider()

    const result = await provider.send('+8801712345678', 'Your visitor pass code is 123456')

    expect(result.success).toBe(true)
    expect(result.messageId).toMatch(/^mock-\d+$/)
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('TO: +8801712345678 | MSG: Your visitor pass code is 123456')
    )

    consoleSpy.mockRestore()
  })
})
