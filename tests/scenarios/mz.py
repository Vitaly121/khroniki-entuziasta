import time, json, base64, io
from playwright.sync_api import sync_playwright
ARGS=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]
def open_museum(p, lite=False, w=1100, h=700):
    b=p.chromium.launch(args=ARGS)
    ctx=b.new_context(viewport={"width":390 if lite else w,"height":760 if lite else h},is_mobile=lite,has_touch=lite)
    pg=ctx.new_page(); pg.add_init_script("window.__MZ_LITE=%s"%("true" if lite else "false"))
    errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:300]))
    pg.route("**/*supabase*/**",lambda r:r.abort()); pg.route("**/*workers.dev*/**",lambda r:r.abort())
    pg.goto("http://localhost:8791/#floor-m1"); time.sleep(6)
    pg.evaluate("document.querySelector('.hallwrap .gate button').click()"); time.sleep(3)
    pg.evaluate("(()=>{const b=[...document.querySelectorAll('button')].find(x=>/Готово/.test(x.textContent));b&&b.click()})()")
    pg.wait_for_function("[...document.querySelectorAll('canvas')].some(c=>c.__mz)",timeout=120000)
    pg.evaluate("window.MZ=[...document.querySelectorAll('canvas')].find(c=>c.__mz).__mz; window.MZC=[...document.querySelectorAll('canvas')].find(c=>c.__mz); MZC.scrollIntoView(); MZC.focus()")
    pg.evaluate("[...document.querySelectorAll('button')].filter(b=>b.textContent.trim()==='×'||b.textContent.trim()==='✕').forEach(b=>b.click())")
    time.sleep(4)
    return b,pg,errs
def st(pg): return pg.evaluate("MZ.st()")
def key(pg,code,ms=60): pg.evaluate(f"MZ.key('{code}',{ms})")
def hold(pg,code,sec):
    pg.evaluate(f"window.dispatchEvent(new KeyboardEvent('keydown',{{code:'{code}',key:'{code}',bubbles:true}}))")
    time.sleep(sec)
    pg.evaluate(f"window.dispatchEvent(new KeyboardEvent('keyup',{{code:'{code}',key:'{code}',bubbles:true}}))")
def shot(pg,w=360):
    d=pg.evaluate(f"MZ.shot({w})"); return base64.b64decode(d.split(',')[1]) if d else None

def gt(pg): return pg.evaluate("MZ.pz.gt")
def wait_gt(pg, sec, cap=40):
    t0=gt(pg); w0=time.time()
    while gt(pg)-t0<sec and time.time()-w0<cap: time.sleep(0.05)
def shotp(pg,w=300,ang=None,dist=2.6):
    a="undefined" if ang is None else ang
    d=pg.evaluate(f"MZ.shotP({w},{a},{dist})"); return base64.b64decode(d.split(',')[1]) if d else None
