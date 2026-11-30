// Tells search engines that support IndexNow (Bing and others, not Google) about the public pages.
const host = 'srijanhub.vercel.app', key = 'ca43ad0b40d51e83360cf6992bf07534';
const urlList = [...(await (await fetch(`https://${host}/sitemap.xml`)).text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ host, key, urlList }) });
console.log(urlList.length, 'pages', r.status, (await r.text()).slice(0, 200));
