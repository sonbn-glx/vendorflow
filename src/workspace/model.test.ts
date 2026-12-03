import { demoVendors } from './demo'
import { createVendor, missingItems, transitionVendor, validationMessage } from './model'

describe('supplier approval', () => {
  const ready = demoVendors.find(vendor => vendor.stage === 'pending')!

  it('requires the checklist before submission', () => {
    const draft = createVendor('draft', demoVendors)
    expect(missingItems(draft)).toContain('Hồ sơ đăng ký doanh nghiệp')
    expect(transitionVendor(draft, 'submit')).toHaveProperty('error')
  })

  it('submits a complete draft before approval and records both transitions', () => {
    const draft = { ...ready, stage: 'draft' as const }
    expect(transitionVendor(draft, 'approve')).toHaveProperty('error')
    const submitted = transitionVendor(draft, 'submit')
    if (!('vendor' in submitted)) throw new Error(submitted.error)
    expect(submitted.vendor.stage).toBe('pending')
    const approved = transitionVendor(submitted.vendor, 'approve')
    if (!('vendor' in approved)) throw new Error(approved.error)
    expect(approved.vendor.stage).toBe('active')
    expect(approved.vendor.history.slice(0, 2).map(event => event.action)).toEqual(['Duyệt hồ sơ', 'Gửi duyệt'])
  })

  it('keeps a vendor active until the stop request is approved', () => {
    const vendor = { ...ready, stage: 'active' as const }
    const requested = transitionVendor(vendor, 'request-stop')
    expect(requested).toMatchObject({ vendor: { stage: 'active', stopRequested: true } })
    if (!('vendor' in requested)) throw new Error(requested.error)
    expect(transitionVendor(requested.vendor, 'stop')).toMatchObject({ vendor: { stage: 'inactive', stopRequested: false } })
  })

  it('rejects a duplicate tax code across different vendors', () => {
    const draft = { ...createVendor('draft', demoVendors), name: 'Demo', taxCode: ' ' + ready.taxCode.toLowerCase() }
    expect(validationMessage(draft, demoVendors)).toBe('Mã số thuế đã được sử dụng trong hồ sơ khác.')
    expect(validationMessage(ready, demoVendors)).toBe('')
  })
})
