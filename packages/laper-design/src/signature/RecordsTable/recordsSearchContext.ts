/**
 * [INPUT]: React createContext/useContext
 * [OUTPUT]: RecordsSearchContext and useRecordsSearch hook
 * [POS]: packages/laper-design/src/signature/RecordsTable/recordsSearchContext.ts
 * [PROTOCOL]: Update this header on change.
 */

import { createContext, useContext } from 'react';

export const RecordsSearchContext = createContext('');

export function useRecordsSearch(): string {
  return useContext(RecordsSearchContext);
}
