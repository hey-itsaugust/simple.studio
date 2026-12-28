"""Make a portable, server-free file with embedded scenes and fonts."""
import sys,base64,re,mimetypes
from pathlib import Path
root=Path(__file__).resolve().parent/'dist'
def data(p):
 return 'data:'+(mimetypes.guess_type(p.name)[0] or 'application/octet-stream')+';base64,'+base64.b64encode(p.read_bytes()).decode()
s=(root/'index.html').read_text()
scripts=''
for name in ['icons','zip','render','app']:
 js=(root/(name+'.js')).read_text()
 if name=='render':
  js='const inlinePhotos='+__import__('json').dumps({f.stem:data(f) for f in root.glob('*.jpg')})+';\n'+re.sub(r"""m\.id\s*\+\s*['"]\.jpg['"]""",'inlinePhotos[m.id]',js)
 scripts+='<script>'+js.replace('</script','<\\/script')+'</script>\n'
s=re.sub(r'<script[^>]+></script>','',s)
s=s.replace('</body>',scripts+'</body>')
css=(root/'style.css').read_text()
for f in root.glob('*.woff2'):css=css.replace(f.name,data(f))
s=re.sub('<link[^>]*style.css[^>]*>','<style>'+css+'</style>',s).replace('mark.svg',data(root/'mark.svg'))
s+='\n<!-- '+(root/'licenses.txt').read_text().replace('--','- -')+' -->'
Path(sys.argv[1]).write_text(s)
