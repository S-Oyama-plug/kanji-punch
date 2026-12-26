#!/usr/bin/env python3
"""漢字パンチの動作確認。画面を1つずつ開いて調べる。

  python3 tools/check.py              全部の画面を開き、開くか、エラー、横のはみ出しを調べる
  python3 tools/check.py game zoo    名前を書いた画面だけ（名前は SCR）
  python3 tools/check.py --shot game  その画面の写真も tools/out/ に残す
  --pc  パソコンの幅（はじめはスマホの幅）

外へは何も送らない（Google の受け取り口への通信は止める）。児童のデータにもさわらない。"""
import sys,re,threading,functools,http.server,pathlib,time
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parent.parent;OUT=ROOT/'tools'/'out'
# 始まったと見なす条件と、はじめに用意するデータ
READY="document.querySelector('#grade [aria-pressed=true]')&&document.querySelector('#unit option')&&!document.getElementById('home').hidden"
SETUP=''
WAIT=400  # 始まってから、おせるようになるまで（ミリ秒）
# 画面の名前：（開く命令, 開いたら見えるもの）。画面をふやしたら、ここに足す
SCR={
 'home':('', '#home:not([hidden])'),
 'opt':("document.querySelector('#optb').click()", '#sset:not([hidden])'),
 'pick':("document.querySelector('#modes [data-m=kihon]').click();document.querySelector('#go').click()", '#pick:not([hidden])'),
 'zoo':("document.querySelector('#zooB').click()", '#pick:not([hidden])'),
 'gacha':("document.querySelector('#gaB').click()", '#gacha:not([hidden])'),
 'bset':("document.querySelector('#modes [data-m=battle]').click();document.querySelector('#go').click()", '#bset:not([hidden])'),
 'net':("document.querySelector('#net').click()", '#login:not([hidden])'),
 'qr':("document.querySelector('#qb').click()", '#qr:not([hidden])'),
 'sensei':("location.hash='#sensei'", '#login:not([hidden])'),
 'medal':("document.querySelector('#mdhB').click()", '#mdh:not([hidden])'),
 'game':("document.querySelector('#modes [data-m=kihon]').click();document.querySelector('#go').click();document.querySelector('#list1 [data-i]').click()", '#game:not([hidden])'),
 'game-chal':("document.querySelector('#modes [data-m=chal]').click();document.querySelector('#go').click()", '#game:not([hidden])'),
 'game-renshu':("document.querySelector('#modes [data-m=renshu]').click();document.querySelector('#go').click();document.querySelector('#list1 [data-i]').click()", '#game:not([hidden])'),
 'battle':("document.querySelector('#modes [data-m=battle]').click();document.querySelector('#go').click();document.querySelector('#bcpu').click()", '#battle:not([hidden])'),
 'gr-1':('document.querySelector(\'#grade [data-g="1"]\').click();const w=setInterval(()=>{if(document.querySelector(\'#grade [data-g="1"][aria-pressed=true]\')){clearInterval(w);document.querySelector(\'#modes [data-m=kihon]\').click();document.querySelector(\'#go\').click();document.querySelector(\'#list1 [data-i]\').click()}},50)', '#game:not([hidden])'),
 'gr-2':('document.querySelector(\'#grade [data-g="2"]\').click();const w=setInterval(()=>{if(document.querySelector(\'#grade [data-g="2"][aria-pressed=true]\')){clearInterval(w);document.querySelector(\'#modes [data-m=kihon]\').click();document.querySelector(\'#go\').click();document.querySelector(\'#list1 [data-i]\').click()}},50)', '#game:not([hidden])'),
 'gr-3':('document.querySelector(\'#grade [data-g="3"]\').click();const w=setInterval(()=>{if(document.querySelector(\'#grade [data-g="3"][aria-pressed=true]\')){clearInterval(w);document.querySelector(\'#modes [data-m=kihon]\').click();document.querySelector(\'#go\').click();document.querySelector(\'#list1 [data-i]\').click()}},50)', '#game:not([hidden])'),
 'gr-4':('document.querySelector(\'#grade [data-g="4"]\').click();const w=setInterval(()=>{if(document.querySelector(\'#grade [data-g="4"][aria-pressed=true]\')){clearInterval(w);document.querySelector(\'#modes [data-m=kihon]\').click();document.querySelector(\'#go\').click();document.querySelector(\'#list1 [data-i]\').click()}},50)', '#game:not([hidden])'),
 'gr-5':('document.querySelector(\'#grade [data-g="5"]\').click();const w=setInterval(()=>{if(document.querySelector(\'#grade [data-g="5"][aria-pressed=true]\')){clearInterval(w);document.querySelector(\'#modes [data-m=kihon]\').click();document.querySelector(\'#go\').click();document.querySelector(\'#list1 [data-i]\').click()}},50)', '#game:not([hidden])'),
 'gr-6':('document.querySelector(\'#grade [data-g="6"]\').click();const w=setInterval(()=>{if(document.querySelector(\'#grade [data-g="6"][aria-pressed=true]\')){clearInterval(w);document.querySelector(\'#modes [data-m=kihon]\').click();document.querySelector(\'#go\').click();document.querySelector(\'#list1 [data-i]\').click()}},50)', '#game:not([hidden])'),
 'gr-c1':('document.querySelector(\'#grade [data-g="c1"]\').click();const w=setInterval(()=>{if(document.querySelector(\'#grade [data-g="c1"][aria-pressed=true]\')){clearInterval(w);document.querySelector(\'#modes [data-m=kihon]\').click();document.querySelector(\'#go\').click();document.querySelector(\'#list1 [data-i]\').click()}},50)', '#game:not([hidden])'),
 'gr-c2':('document.querySelector(\'#grade [data-g="c2"]\').click();const w=setInterval(()=>{if(document.querySelector(\'#grade [data-g="c2"][aria-pressed=true]\')){clearInterval(w);document.querySelector(\'#modes [data-m=kihon]\').click();document.querySelector(\'#go\').click();document.querySelector(\'#list1 [data-i]\').click()}},50)', '#game:not([hidden])'),
}
def main():
    a=sys.argv[1:];shot='--shot' in a;pc='--pc' in a;want=[x for x in a if not x.startswith('--')]
    miss=[w for w in want if w not in SCR]
    if miss:sys.exit(f'その名前の画面はない：{" ".join(miss)}\n使える名前：{" ".join(SCR)}')
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*_):pass
        def copyfile(self,s,o):
            try:super().copyfile(s,o)
            except (BrokenPipeError,ConnectionResetError):pass
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(ROOT)));threading.Thread(target=srv.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{srv.server_port}/';bad=[];t0=time.time()
    with sync_playwright() as p:
        try:br=p.chromium.launch()
        except Exception:br=p.chromium.launch(executable_path='/usr/bin/google-chrome')
        c=br.new_context(viewport={'width':1100,'height':800} if pc else {'width':390,'height':780},has_touch=not pc,is_mobile=not pc,timezone_id='Asia/Tokyo',locale='ja-JP')
        c.route(re.compile(r'^https?://(?!127\.0\.0\.1)'),lambda r:r.abort())
        g=c.new_page();err=[];g.on('pageerror',lambda e:err.append(str(e)));g.on('response',lambda r:err.append(f'{r.status} {r.url}') if r.status>=400 and 'favicon' not in r.url else None)
        g.goto(url);g.wait_for_function(READY)
        if SETUP:g.evaluate('async()=>{'+SETUP+'}');g.wait_for_timeout(300)
        keep=g.evaluate('JSON.stringify(localStorage)')
        for n in want or SCR:
            js,sel=SCR[n]
            try:
                g.goto(url+'config.js');g.evaluate("k=>{localStorage.clear();Object.assign(localStorage,JSON.parse(k))}",keep);g.goto(url);g.wait_for_function(READY);g.wait_for_timeout(WAIT);g.evaluate('()=>{'+js+'}');g.wait_for_selector(sel,state='visible',timeout=4000)
            except Exception as e:bad.append(f'{n}：開かない（{str(e).splitlines()[0]}）')
            g.wait_for_timeout(2000 if n.startswith(('game','battle')) else 350);w=g.evaluate('document.documentElement.scrollWidth-innerWidth')
            if w>1:bad.append(f'{n}：横に{w}pxはみ出している')
            while err:bad.append(f'{n}：{err.pop(0)}')
            if shot:OUT.mkdir(exist_ok=True);g.screenshot(path=str(OUT/f'{n}.png'))
        br.close()
    srv.shutdown();print(f'{len(want or SCR)}画面を確認（{time.time()-t0:.0f}秒）')
    if bad:print('問題あり');[print(' -',b) for b in dict.fromkeys(bad)];sys.exit(1)
    print('問題なし')
main()
