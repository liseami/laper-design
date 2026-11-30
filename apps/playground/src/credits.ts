/**
 * [INPUT]: none (pure data)
 * [OUTPUT]: SourceCredit type, DITHER_KIT_CREDIT, reactBitsCredit(name, path)
 * [POS]: apps/playground/src/credits.ts — single registry of third-party origins shown by Specimen; mirrors /THIRD_PARTY_NOTICES.md
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */

export interface SourceCredit {
  name: string;
  author: string;
  href: string;
  license: string;
}

export const DITHER_KIT_CREDIT: SourceCredit = {
  name: 'dither-kit',
  author: 'Boring Software Inc.',
  href: 'https://github.com/Boring-Software-Inc/dither-kit',
  license: 'MIT',
};

/** React Bits demos live in ../vendor/react-bits and never ship in the npm package */
export function reactBitsCredit(name: string, path: string): SourceCredit {
  return {
    name: `React Bits · ${name}`,
    author: 'David Haz',
    href: `https://reactbits.dev/${path}`,
    license: 'MIT + Commons Clause',
  };
}
