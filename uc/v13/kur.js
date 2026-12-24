/* robots.txt sekmesinde deneme sayfasını kurar: KUR('<commit adresi>') */
window.KUR = async function (R, o) {
  o = o || {}; const al = u => fetch(R + u).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r; });
  let [h, c, s, z, ust, ayna] = await Promise.all([al('sayfa.txt').then(r => r.text()), al('sinema.css').then(r => r.text()), al('sinema.js').then(r => r.text()), al('deniz.js').then(r => r.text()), al(o.ust || 'otel-ust-1920.webp').then(r => r.arrayBuffer()), al('otel-ayna-1440.webp').then(r => r.arrayBuffer())]);
  const olc = await al('olc.js').then(r => r.text()), K = 'https://aspakbodrum.com/', bl = b => URL.createObjectURL(new Blob([b], { type: 'image/webp' }));
  const n0 = s.length; s = s.replace(/\w+\.currentScript&&\w+\.currentScript\.src\?\w+\.currentScript\.src\.replace\([^)]*\):""/, JSON.stringify(K)); const n1 = s.length; s = s.replace(/\w+\+"js\/deniz\.js"\+\w+/, 'window.__deniz'); const n2 = s.length; s = s.split('googletagmanager.com').join('olcum.invalid');
  c = c.split('../fonts/').join('/fonts/'); const on = 'window.ASPAK_FOTO=' + JSON.stringify({ 'otel-ust': bl(ust), 'otel-ayna': bl(ayna) }) + ';window.__deniz=' + JSON.stringify(URL.createObjectURL(new Blob([o.susuz ? '' : z], { type: 'text/javascript' }))) + ';';
  h = h.replace(/<link rel="stylesheet" href="css\/sinema\.css[^>]*>/, () => '<base href="' + K + '"><style>' + c + '</style>').replace(/<script type="speculationrules">[\s\S]*?<\/script>/, '').replace(/<script src="js\/sinema\.js[^>]*><\/script>/, () => '').split('googletagmanager.com').join('olcum.invalid').replace('</body>', () => '<script>' + on + '<\/script><script>' + s + '<\/script><script>' + olc + '<\/script></body>');
  document.open(); document.write(h); document.close(); return [n0, n1, n2, h.length];
};
