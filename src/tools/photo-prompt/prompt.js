export const STYLES = {
  studio: ['Clean studio portrait', 'a clean studio portrait with a plain backdrop'], eighties: ['1980s India', 'a 1980s Indian film-camera photo with warm faded colours and soft grain'], nineties: ['1990s flash photo', 'a 1990s snapshot with direct flash, slight grain and natural imperfections'],
  bw: ['Black and white', 'a classic black and white portrait with deep shadows'], festive: ['Festive evening', 'a portrait on a festive evening with diyas and warm lights softly blurred behind'], street: ['Rainy street', 'a portrait on a rainy Indian street at dusk with reflections on the road'],
  pro: ['Profile photo for work', 'a professional profile photo suitable for a resume'], travel: ['Hill station', 'a portrait at a misty hill station at sunrise'], paint: ['Watercolour painting', 'a soft watercolour painting on textured paper'],
};
export const LIGHT = { soft: ['Soft daylight', 'soft natural daylight'], golden: ['Golden hour', 'golden hour sunlight'], studio: ['Studio light', 'even studio lighting'], window: ['Window light', 'gentle window light from one side'] };
export const FRAME = { close: ['Head and shoulders', 'head and shoulders'], half: ['Waist up', 'waist up'], full: ['Full body', 'full body'] };
export const RATIO = { '4:5': 'Instagram post, 4:5', '9:16': 'Story or Short, 9:16', '1:1': 'Profile picture, 1:1', '16:9': 'Wide, 16:9' };
export function build({ style, light, frame, ratio, outfit, extra, keep }) {
  for (const [m, k] of [[STYLES, style], [LIGHT, light], [FRAME, frame], [RATIO, ratio]]) if (!Object.hasOwn(m, k)) throw new RangeError('Choose an option from each list');
  const t = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().replace(/[.]+$/, '').slice(0, max); const o = t(outfit, 120), x = t(extra, 200);
  return [`Edit the photo I have uploaded into ${STYLES[style][1]}.`, keep ? 'Keep my face exactly as it is: same features, skin tone, age, hair and expression. Do not slim, smooth or beautify.' : '', o && `Clothing: ${o}.`, `Light: ${LIGHT[light][1]}. Framing: ${FRAME[frame][1]}. Aspect ratio ${ratio}.`, x && `Also: ${x}.`, 'Natural hands and eyes, realistic detail, no text, no watermark, no extra people.'].filter(Boolean).join(' ');
}
