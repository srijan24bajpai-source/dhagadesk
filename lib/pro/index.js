// Paid features for new tools. Each is a pure function: (body) => JSON-safe result. No network, no env, no files.
// Add one per tool: import it here and list it under its slug.
import { statement } from '../statement.js';
export const features = new Map([['duedesk-statement', (b) => ({ csv: statement(b) })]]);
