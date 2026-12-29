import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AUTH_TOKEN_STORAGE_KEY, apiClient, ApiClientError, setStoredToken } from './apiClient'

describe('Step 16 Typed Flask API Client', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('sends bearer token and handles login, leads, and error envelopes', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = String(input)
      if (url === '/api/auth/login') {
        return new Response(
          JSON.stringify({
            token: 'signed-token-123',
            user: {
              id: 'u1',
              name: 'Nadia Rahman',
              email: 'nadia.rahman@leadflow.local',
              role: 'staff',
              createdAt: '2026-12-29T00:00:00Z',
            },
          }),
          { status: 200 },
        )
      }
      if (url === '/api/leads') {
        const headers = new Headers(init?.headers)
        expect(headers.get('Authorization')).toBe('Bearer signed-token-123')
        return new Response(JSON.stringify({ leads: [] }), { status: 200 })
      }
      return new Response(
        JSON.stringify({ error: { code: 'forbidden', message: 'Admin only' } }),
        { status: 403 },
      )
    })

    const loginRes = await apiClient.login('nadia.rahman@leadflow.local', 'StaffPass123!')
    expect(loginRes.token).toBe('signed-token-123')
    setStoredToken(loginRes.token)
    expect(window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)).toBe('signed-token-123')

    const leadsRes = await apiClient.getLeads()
    expect(leadsRes.leads).toEqual([])
    expect(fetchMock).toHaveBeenCalledTimes(2)

    await expect(apiClient.getAuditLogs()).rejects.toMatchObject({
      status: 403,
      code: 'forbidden',
      message: 'Admin only',
    } satisfies Partial<ApiClientError>)
  })
})
