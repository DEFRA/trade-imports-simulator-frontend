import {
  FIS_REFERENCE_PATTERN,
  fisReference,
  isFisReference,
  parseFisReference
} from './fis-reference.js'

describe('#FIS_REFERENCE_PATTERN', () => {
  test('Should be the format the FIS team confirmed', () => {
    expect(FIS_REFERENCE_PATTERN.source).toBe(
      '^GBN-FIS-[0-9]{2}-[0-9A-HJKMNP-TV-Z]{6}$'
    )
  })
})

describe('#isFisReference', () => {
  test.each([
    'GBN-FIS-26-000001',
    'GBN-FIS-00-ABCDEF',
    'GBN-FIS-99-ZZZZZZ',
    'GBN-FIS-26-HJKMNP'
  ])('Should accept %s', (reference) => {
    expect(isFisReference(reference)).toBe(true)
  })

  test.each([
    'GBN-FIS-26-00000I',
    'GBN-FIS-26-00000L',
    'GBN-FIS-26-00000O',
    'GBN-FIS-26-00000U',
    'GBN-FIS-26-00000a',
    'GBN-FIS-2026-000001',
    'GBN-FIS-26-0000001',
    'GBN-FIS-26-00001',
    ' GBN-FIS-26-000001',
    'GBN-FIS-26-000001\n',
    'IUU.GB.2026.0000001',
    '',
    undefined
  ])('Should refuse %j', (reference) => {
    expect(isFisReference(reference)).toBe(false)
  })
})

describe('#fisReference', () => {
  test.each([
    [26, 1, 'GBN-FIS-26-000001'],
    [26, 9, 'GBN-FIS-26-000009'],
    [26, 10, 'GBN-FIS-26-00000A'],
    [26, 42, 'GBN-FIS-26-00001A'],
    [7, 1024, 'GBN-FIS-07-000100']
  ])('Should make year %i sequence %i %s', (year, sequence, expected) => {
    expect(fisReference(year, sequence)).toBe(expected)
    expect(isFisReference(expected)).toBe(true)
  })
})

describe('#parseFisReference', () => {
  test('Should read the year and sequence', () => {
    expect(parseFisReference('GBN-FIS-26-00001A')).toEqual({
      year: 26,
      sequence: 42
    })
  })

  test('Should refuse a reference not in the format', () => {
    expect(parseFisReference('IUU.GB.2026.0000001')).toBeNull()
  })
})
