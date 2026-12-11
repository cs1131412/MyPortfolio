// Unit tests for the API client (fetch is replaced with a fake for each test).
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { ApiError, projectsApi, request, setUnauthorizedHandler } from './api.js'

const jsonResponse = (status, body) => ({ ok: status < 400, status, json: async () => body })

describe('request()', () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn()
  })

  it('sends JSON with the Bearer token and returns the parsed body', async () => {
    fetch.mockResolvedValue(jsonResponse(200, { ok: true }))
    const data = await request('/api/projects', { method: 'POST', body: { title: 'X' }, token: 'abc' })
    expect(data).toEqual({ ok: true })
    expect(fetch).toHaveBeenCalledWith('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer abc' },
      body: JSON.stringify({ title: 'X' }),
    })
  })

  it("throws an ApiError carrying the server's message and status", async () => {
    fetch.mockResolvedValue(jsonResponse(403, { error: 'Admin access required' }))
    const error = await request('/api/projects', { method: 'POST', body: {}, token: 't' }).catch((e) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect(error.message).toBe('Admin access required')
    expect(error.status).toBe(403)
  })

  it('explains when the server cannot be reached', async () => {
    fetch.mockRejectedValue(new TypeError('Failed to fetch'))
    await expect(request('/api/projects')).rejects.toThrow('Cannot reach the server')
  })

  it('reports an expired/invalid token (401 with a token) so the app can sign out', async () => {
    const onUnauthorized = vi.fn()
    setUnauthorizedHandler(onUnauthorized)
    fetch.mockResolvedValue(jsonResponse(401, { error: 'UnauthorizedError: jwt expired' }))
    await expect(request('/api/contacts', { token: 'old' })).rejects.toThrow('jwt expired')
    expect(onUnauthorized).toHaveBeenCalledOnce()
  })

  it('does not sign out on a 401 when no token was sent (e.g. a wrong password)', async () => {
    const onUnauthorized = vi.fn()
    setUnauthorizedHandler(onUnauthorized)
    fetch.mockResolvedValue(jsonResponse(401, { error: "Email and password don't match." }))
    await expect(request('/auth/signin', { method: 'POST', body: {} })).rejects.toThrow("don't match")
    expect(onUnauthorized).not.toHaveBeenCalled()
  })

  it('resource helpers build the right URL and method', async () => {
    fetch.mockResolvedValue(jsonResponse(200, {}))
    await projectsApi.update('42', { title: 'New' }, 't')
    expect(fetch).toHaveBeenCalledWith('/api/projects/42', expect.objectContaining({ method: 'PUT' }))
    await projectsApi.remove('42', 't')
    expect(fetch).toHaveBeenLastCalledWith('/api/projects/42', expect.objectContaining({ method: 'DELETE' }))
  })
})
