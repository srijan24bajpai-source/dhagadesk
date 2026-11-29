import { pass, api } from '/assets/pay.js';
import { saveFile } from '/assets/save.js';
const $ = (i) => document.getElementById(i); let current;
const say = (t) => { $('nm').textContent = t; };
export function open(i) { current = i; $('noticeBox').hidden = false; $('nt').hidden = $('pr').hidden = true; say(''); $('noticeBox').scrollIntoView({ block: 'nearest' }); }
$('mk').onclick = async () => {
  const p = pass(); if (!p) return say('You need a Pro pass for this notice. See Pro to buy or restore one.');
  $('mk').disabled = true; say('Creating notice');
  try { const r = await api('notice', { ...current, seller: $('seller').value || current.seller, udyam: $('udyam').value, license: p.license }); $('nt').textContent = r.text; $('nt').hidden = $('pr').hidden = false; say('Notice created. Check every detail before you send it.'); } catch (e) { say(e.message); }
  $('mk').disabled = false;
};
$('st').onclick = async () => {
  const p = pass(); if (!p) return say('You need a Pro pass for this statement. See Pro to buy or restore one.');
  $('st').disabled = true; say('Creating statement');
  try { const r = await api('statement', { ...current, license: p.license }); await saveFile(new Blob(['\ufeff' + r.csv], { type: 'text/csv' }), 'interest-statement.csv'); say('Statement downloaded.'); } catch (e) { say(e.message); }
  $('st').disabled = false;
};
$('pr').onclick = () => window.print();
