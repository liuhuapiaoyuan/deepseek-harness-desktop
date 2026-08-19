import { describe, expect, it } from 'vitest'
import { cloudRequestUrl, CloudAccountError, resolveCloudBaseUrl } from '../src/host/cloud-http.js'

describe('cloud http helpers', () => {
  it('prefers an explicit config URL over the environment', () => {
    const previous = process.env.DSH_SHUANGYUAN_CLOUD_BASE_URL
    process.env.DSH_SHUANGYUAN_CLOUD_BASE_URL = 'https://env.example'
    try {
      expect(resolveCloudBaseUrl('https://config.example/')).toBe('https://config.example')
      expect(resolveCloudBaseUrl('')).toBe('https://env.example')
    } finally {
      if (previous === undefined) delete process.env.DSH_SHUANGYUAN_CLOUD_BASE_URL
      else process.env.DSH_SHUANGYUAN_CLOUD_BASE_URL = previous
    }
  })

  it('pins requests to the configured origin', () => {
    expect(cloudRequestUrl('https://cloud.example', '/api/desktop/session').href)
      .toBe('https://cloud.example/api/desktop/session')
    expect(() => cloudRequestUrl('https://cloud.example', 'https://evil.example/x')).toThrow(CloudAccountError)
  })
})
