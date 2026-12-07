const SPREADSHEET_ID = '1qGjGea8cKHfza8-TKSY7KCivIjKYZiRngCgSWeMZ2OA';
const SHEET_NAME = '시트1';
const TARGET_CELL = 'D8';
const SHEET_GID = '0';

/**
 * Parses an RFC-4180 style CSV string into a 2D array of cell strings,
 * preserving newlines inside double-quoted cells.
 */
export function parseCsv(csvText: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  const normalized = csvText.replace(/^\uFEFF/, '');

  for (let i = 0; i < normalized.length; i++) {
    const char = normalized[i];
    const nextChar = normalized[i + 1];

    if (inQuotes) {
      if (char === '"') {
        if (nextChar === '"') {
          currentField += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        currentField += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        currentRow.push(currentField);
        currentField = '';
      } else if (char === '\r' && nextChar === '\n') {
        currentRow.push(currentField);
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
        i++;
      } else if (char === '\n' || char === '\r') {
        currentRow.push(currentField);
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
      } else {
        currentField += char;
      }
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  return rows;
}

/**
 * Fetches cell D8 of '시트1' from Google Sheets on page load/refresh.
 * Primary: gviz CSV query endpoint targeting sheet name + range D8 directly (no redirects).
 * Fallback: export CSV endpoint (gid=0) reading row 8 (index 7), column D (index 3).
 */
export async function fetchScheduleD8(signal?: AbortSignal): Promise<string | null> {
  const cacheBuster = Date.now();

  const gvizUrl = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(
    SHEET_NAME
  )}&range=${TARGET_CELL}&_t=${cacheBuster}`;

  try {
    const response = await fetch(gvizUrl, { signal });
    if (response.ok) {
      const text = await response.text();
      const rows = parseCsv(text);
      const cellValue = rows[0]?.[0]?.trim();
      if (cellValue) {
        return cellValue;
      }
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return null;
    }
  }

  const exportUrl = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/export?format=csv&gid=${SHEET_GID}&_t=${cacheBuster}`;

  try {
    const response = await fetch(exportUrl, { signal });
    if (response.ok) {
      const text = await response.text();
      const rows = parseCsv(text);
      const cellValue = rows[7]?.[3]?.trim();
      if (cellValue) {
        return cellValue;
      }
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return null;
    }
  }

  return null;
}
