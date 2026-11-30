import type { TableInfo } from '@/domain/types';

/**
 * SIMULATED table registry. In production the QR encodes an opaque, signed
 * token issued by the backend (rotatable per table); here tokens are static.
 * URL format printed on each table: https://<outlet-domain>/t/<token>
 */
export interface TableRecord extends TableInfo {
  token: string;
}

const AREAS = ['Indoor', 'Indoor', 'Indoor', 'Indoor', 'Jendela', 'Jendela', 'Teras', 'Teras', 'Teras', 'Bar', 'Bar', 'Lantai 2'];

export const TABLES: TableRecord[] = AREAS.map((area, i) => {
  const label = String(i + 1).padStart(2, '0');
  // Deterministic demo token, e.g. RK04-9C2A
  const hash = ((i + 1) * 2654435761) % 0xffff;
  return {
    id: `table-${label}`,
    label,
    area,
    seats: area === 'Bar' ? 2 : 4,
    token: `RK${label}-${hash.toString(16).toUpperCase().padStart(4, '0')}`,
  };
});

export function resolveTableToken(input: string): TableRecord | undefined {
  const raw = input.trim();
  // Accept a full URL scanned from the QR, a token, or a plain table number ("4", "04").
  const fromUrl = raw.match(/\/t\/([A-Za-z0-9-]+)/)?.[1];
  const token = (fromUrl ?? raw).toUpperCase();
  return (
    TABLES.find((t) => t.token === token) ??
    (/^\d{1,2}$/.test(token) ? TABLES.find((t) => t.label === token.padStart(2, '0')) : undefined)
  );
}
