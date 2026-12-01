// Fills size fields from a link such as ?w=200&h=230&min=20&max=50. Numbers only.
const q = new URLSearchParams(location.search), $ = (i) => document.getElementById(i);
const kind = q.get('kind'); if ($('kind')?.options && /^[0-2]$/.test(kind ?? '')) $('kind').selectedIndex = +kind;
let set = false; for (const k of ['w', 'h', 'min', 'max']) { const v = q.get(k); if (/^\d{1,5}$/.test(v ?? '') && $(k)) { $(k).value = v; set = true; } }
if (set && $('preset')) $('preset').value = '';
