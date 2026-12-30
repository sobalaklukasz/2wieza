import http.server, os, functools, re
OUT=os.path.dirname(os.path.abspath(__file__)); REPO=os.environ.get('GRA') or os.path.abspath(os.path.join(OUT,'..','..','..'))
PRE="<script>try{localStorage.fig_jezyk||='pl'}catch{}{const q=new URLSearchParams(location.search);let a=(+q.get('seed')||1)*2654435761>>>0;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}window.onerror=(m,u,l,c)=>fetch('/err.txt',{method:'POST',body:m+' '+u+' '+l+':'+c})</script>"
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def s_(s,d,t):
        s.send_response(200); s.send_header('Content-Type',t); s.send_header('Content-Length',str(len(d))); s.send_header('Cache-Control','no-store'); s.end_headers(); s.wfile.write(d)
    def do_POST(s):
        n=os.path.basename(s.path); d=s.rfile.read(int(s.headers['Content-Length'])); open(os.path.join(OUT,n),'wb').write(d); s.s_(b'ok','text/plain')
    def do_GET(s):
        if s.path.startswith('/__bot.js'): return s.s_(open(os.path.join(OUT,'bot.js'),'rb').read(),'text/javascript')
        if s.path.startswith('/__egz.js'):
            b=open(os.path.join(OUT,'bot.js'),encoding='utf8').read(); b=b[:b.index('(async () => {')]; return s.s_((b+open(os.path.join(OUT,'egz.js'),encoding='utf8').read().replace("'use strict';",'',1)).encode('utf8'),'text/javascript')
        if s.path.startswith('/figurki/index.html') and 'job=' in s.path:
            h=open(REPO+r'\figurki\index.html',encoding='utf8').read(); i=h.index('<head>')+6 if '<head>' in h else h.index('<meta')
            h=h[:i]+PRE+h[i:]; h=h.replace('</body>','')+('<script src="/__egz.js"></script>' if '%22egz%22' in s.path else '<script src="/__bot.js"></script>')
            return s.s_(h.encode('utf8'),'text/html; charset=utf-8')
        import urllib.parse as U
        if not os.path.exists(REPO+U.urlparse(s.path).path.replace('/','\\')): open(os.path.join(OUT,'brak.txt'),'a').write(s.path+'\n')
        super().do_GET()
    def log_message(s,*a): pass
http.server.ThreadingHTTPServer.request_queue_size=256
http.server.ThreadingHTTPServer(('127.0.0.1',8161),functools.partial(H,directory=REPO)).serve_forever()
