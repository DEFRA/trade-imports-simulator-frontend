// FIS references, as the Fish Import Service numbers its notifications: GBN-FIS-YY-XXXXXX, YY the two
// digit year and XXXXXX a sequence number in Crockford base 32 (0-9 and A-Z without I, L, O and U), zero
// padded. The simulator takes any reference, so error scenarios can be tested; the create form only says
// when a reference isn't one of these.
export const FIS_REFERENCE_FORMAT = 'GBN-FIS-YY-XXXXXX'

export const FIS_REFERENCE_PATTERN = /^GBN-FIS-[0-9]{2}-[0-9A-HJKMNP-TV-Z]{6}$/

export const FIS_REFERENCE_EXAMPLE = 'GBN-FIS-26-000001'

export const FIS_REFERENCE_NOTICE = `This is not a valid FIS reference (${FIS_REFERENCE_FORMAT}, such as ${FIS_REFERENCE_EXAMPLE}), but the simulator will accept it, so you can test error scenarios.`

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'

export const isFisReference = (reference) =>
  typeof reference === 'string' && FIS_REFERENCE_PATTERN.test(reference)

/** The FIS reference for a two digit year and sequence number, e.g. GBN-FIS-26-00001A for 26 and 42. */
export function fisReference(year, sequence) {
  let characters = ''
  for (let rest = sequence, i = 0; i < 6; i++) {
    characters = ALPHABET[rest % ALPHABET.length] + characters
    rest = Math.floor(rest / ALPHABET.length)
  }
  return `GBN-FIS-${String(year).padStart(2, '0')}-${characters}`
}

/** The year and sequence number of a FIS reference, e.g. { year: 26, sequence: 42 } for GBN-FIS-26-00001A, or null if it isn't one. */
export function parseFisReference(reference) {
  if (!isFisReference(reference)) return null
  return {
    year: Number(reference.slice(8, 10)),
    sequence: [...reference.slice(11)].reduce(
      (sequence, character) =>
        sequence * ALPHABET.length + ALPHABET.indexOf(character),
      0
    )
  }
}
