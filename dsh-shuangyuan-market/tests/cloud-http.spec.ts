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

  it('falls back to the unpackaged catalog origin when no cloud URL is set', () => {
    const previousCloud = process.env.DSH_SHUANGYUAN_CLOUD_BASE_URL
    const previousDev = process.env.DSH_SHUANGYUAN_MARKET_DEV
    const previousCatalog = process.env.DSH_SHUANGYUAN_MARKET_API_BASE_URL
    delete process.env.DSH_SHUANGYUAN_CLOUD_BASE_URL
    process.env.DSH_SHUANGYUAN_MARKET_DEV = '1'
    process.env.DSH_SHUANGYUAN_MARKET_API_BASE_URL = 'http://127.0.0.1:3000/'
    try {
      expect(resolveCloudBaseUrl('')).toBe('http://127.0.0.1:3000')
    } finally {
      if (previousCloud === undefined) delete process.env.DSH_SHUANGYUAN_CLOUD_BASE_URL
      else process.env.DSH_SHUANGYUAN_CLOUD_BASE_URL = previousCloud
      if (previousDev === undefined) delete process.env.DSH_SHUANGYUAN_MARKET_DEV
      else process.env.DSH_SHUANGYUAN_MARKET_DEV = previousDev
      if (previousCatalog === undefined) delete process.env.DSH_SHUANGYUAN_MARKET_API_BASE_URL
      else process.env.DSH_SHUANGYUAN_MARKET_API_BASE_URL = previousCatalog
    }
  })
})
