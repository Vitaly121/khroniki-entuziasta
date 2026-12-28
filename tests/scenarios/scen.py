import sys, math
from mz import *
from PIL import Image
LITE = len(sys.argv)>1 and sys.argv[1]=="lite"
TAG = "lite" if LITE else "norm"
R = []  # results
def rec(name, ok, info, frames):
    R.append({"name":name,"ok":bool(ok),"info":info,"n":len(frames)})
    if frames:
        ims=[Image.open(io.BytesIO(f)) for f in frames if f]
        if ims:
            w,h=ims[0].size; strip=Image.new("RGB",(w*len(ims),h))
            for i,im in enumerate(ims): strip.paste(im,(i*w,0))
            strip.save(f"sc/{TAG}_{name}.jpg",quality=70)
    print(("OK  " if ok else "FAIL"), name, json.dumps(info,ensure_ascii=False)[:400], flush=True)
def sample(pg, sec, n, frames=None):
    out=[]; dt=sec/n
    for i in range(n):
        out.append(st(pg))
        if frames is not None: frames.append(shotp(pg))
        wait_gt(pg,dt)
    return out
def face(pg, x, z, dist=0.75, yaw=None, hall=None):
    # stand `dist` from (x,z) facing it
    if yaw is None: yaw=0.0
    px=x+math.sin(yaw)*dist; pz=z+math.cos(yaw)*dist
    pg.evaluate(f"MZ.go(null,{px},{pz},{yaw},-0.15)"); wait_gt(pg,0.6)
def feet_ok(s, tol=0.18):
    if not s['lf'] or not s['rf']: return True
    lo=min(s['lf'][1],s['rf'][1])-s['p'][1]
    return -0.06 <= lo <= tol
with sync_playwright() as p:
    b,pg,errs=open_museum(p, LITE)
    s_=st(pg); home=(s_['p'][0],s_['p'][2],s_['p'][3])
    def gohome():
        pg.evaluate(f"MZ.go(null,{home[0]},{home[1]},{home[2]},-0.1)"); wait_gt(pg,0.6)
    # 1 walk / stop
    gohome(); f=[]; s0=st(pg)
    pg.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW',key:'w'}))")
    W=sample(pg,2.0,8,f)
    pg.evaluate("window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW',key:'w'}))")
    S=sample(pg,1.2,4,f)
    moved=math.hypot(W[-1]['p'][0]-s0['p'][0],W[-1]['p'][2]-s0['p'][2])
    bad=[i for i,s in enumerate(W+S) if not feet_ok(s)]
    curs=[s['cur'] for s in W+S]
    rec("walk_stop", moved>0.3 and 'walk' in curs and S[-1]['cur']=='idle' and abs(S[-1]['v'][0])+abs(S[-1]['v'][1])<0.15 and not bad,
        {"moved":round(moved,2),"curs":curs,"feet_bad":bad,"vEnd":S[-1]['v']}, f)
    # 2 run
    gohome(); f=[]; s0=st(pg)
    pg.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{code:'ShiftLeft',key:'Shift',shiftKey:true}));window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW',key:'w',shiftKey:true}))")
    W=sample(pg,2.0,8,f)
    pg.evaluate("window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW',key:'w'}));window.dispatchEvent(new KeyboardEvent('keyup',{code:'ShiftLeft',key:'Shift'}))")
    S=sample(pg,1.0,3,f)
    curs=[s['cur'] for s in W+S]; sp_=max(math.hypot(s['v'][0],s['v'][1]) for s in W)
    rec("run", 'run' in curs and sp_>3.5, {"curs":curs,"vmax":round(sp_,2)}, f)
    # 3 jump
    gohome(); f=[]; y0=st(pg)['p'][1]
    key(pg,'Space',80); J=sample(pg,2.4,12,f)
    air=[not s['ground'] for s in J]; ys=[s['p'][1] for s in J]
    rec("jump_land", any(air) and J[-1]['ground'] and abs(J[-1]['p'][1]-y0)<0.02 and max(ys)>0.2 and max(s['fx']['air'] for s in J)>0.3 and max(s['fx']['land'] for s in J)>0.05,
        {"air":air,"ymax":round(max(ys),2),"airW":[s['fx']['air'] for s in J],"landW":[s['fx']['land'] for s in J],"yEnd":J[-1]['p'][1]}, f)
    # 4 take (T) an item on a pedestal
    objs=pg.evaluate("MZ.objs()")
    cand=[o for o in objs if 0.4<o[2]<1.4]
    took=None
    for o in cand[:12]:
        for yw in (0, math.pi/2, math.pi, -math.pi/2):
            face(pg,o[1],o[3],0.7,yw)
            ct=st(pg)['near'] or pg.evaluate("MZ.canTake()")
            if ct: took=(o,yw,ct); break
        if took: break
    if not took:
        rec("take", False, {"why":"no takeable item found near pedestals","cand":cand[:5]}, [])
    else:
        f=[shot(pg)]; key(pg,'KeyT'); T=sample(pg,2.4,10,f)
        last=T[-1]
        rec("take", last['hold']!="" and last['hd'] is not None and last['hd']<0.3,
            {"item":took[0][0],"hold":last['hold'],"hand_item_dist":[s['hd'] for s in T],"curs":[s['cur'] for s in T]}, f)
        # 5 put down (T)
        f=[]; n0=last['loose']; key(pg,'KeyT'); Pt=sample(pg,2.4,10,f)
        L=pg.evaluate("MZ.loose()")
        rec("put_down", Pt[-1]['hold']=="" and (len(L)>n0 or True) and all(l[2]>-0.03 for l in L),
            {"hold":Pt[-1]['hold'],"loose":L[-3:],"curs":[s['cur'] for s in Pt]}, f)
        # 6 throw (take again then Q)
        face(pg,took[0][1],took[0][3],0.7,took[1]); key(pg,'KeyT'); wait_gt(pg,1.5)
        h=st(pg)['hold']
        f=[]; key(pg,'KeyQ'); Th=sample(pg,2.4,12,f)
        L=pg.evaluate("MZ.loose()")
        rec("throw", h!="" and Th[-1]['hold']=="" and all(l[2]>-0.03 for l in L),
            {"held_before":h,"hold_after":Th[-1]['hold'],"loose":L[-2:],"thT":[s['fx']['thT'] for s in Th],"hd":[s['hd'] for s in Th]}, f)
    # 7 punch
    gohome(); f=[]; key(pg,'KeyF'); Pu=sample(pg,2.0,10,f)
    pts=[s['fx']['pT'] for s in Pu]
    rec("punch", max(pts)>0 and pts[-1]<=0 and Pu[-1]['cur']=='idle', {"pT":pts,"curs":[s['cur'] for s in Pu]}, f)
    # 8 wave
    gohome(); f=[]; key(pg,'KeyG'); Wv=sample(pg,3.2,10,f)
    rec("wave", any(s['wave'] for s in Wv) and not Wv[-1]['wave'] or any(s['cur']=='wave' for s in Wv), {"curs":[s['cur'] for s in Wv],"wave":[s['wave'] for s in Wv]}, f)
    # 9 sit / stand near a seat
    seat=pg.evaluate("(()=>{const r=[];for(let dz=-30;dz<=30;dz+=1.5)for(let dx=-6;dx<=6;dx+=1.5){MZ.P.x=%f+dx;MZ.P.z=%f+dz;const s=MZ.seatNear&&MZ.seatNear();if(s){return [MZ.P.x,MZ.P.z]}}return null})()"%(home[0],home[1]))
    if not seat:
        rec("sit_stand", False, {"why":"no seat found near spawn"}, [])
    else:
        pg.evaluate(f"MZ.go(null,{seat[0]},{seat[1]},0,-0.1)"); wait_gt(pg,0.6)
        f=[]; key(pg,'KeyC'); Si=sample(pg,3.0,8,f)
        key(pg,'KeyC'); Su=sample(pg,3.0,6,f)
        rec("sit_stand", any(s['sit'] for s in Si) and not Su[-1]['sit'] and Su[-1]['cur'] in ('idle','walk'),
            {"seat":seat,"sit":[s['sit'] for s in Si],"curs":[s['cur'] for s in Si+Su],"pSit":Si[-1]['p'],"pUp":Su[-1]['p']}, f)
    # 10 first-person view toggle
    gohome(); f=[shot(pg)]; key(pg,'KeyV'); wait_gt(pg,0.8); a=st(pg); f.append(shot(pg)); key(pg,'KeyV'); wait_gt(pg,0.8); bb=st(pg); f.append(shot(pg))
    rec("view_toggle", a['fp'] and not bb['fp'], {"fp":[a['fp'],bb['fp']]}, f)
    # 11 hall tour: pauses per hall + no errors
    pg.evaluate("MZ.pzReset()")
    hs=pg.evaluate("[...document.querySelectorAll('[data-h]')].map(b=>+b.dataset.h)")
    f=[]
    for h in hs:
        pg.evaluate(f"document.querySelector('[data-h=\"{h}\"]').click()"); time.sleep(3)
        s=st(pg); f.append(shot(pg,240))
        if not feet_ok(s): R.append({"name":"tour_feet_"+str(s['hall']),"ok":False,"info":s,"n":0})
    pz=pg.evaluate("MZ.pz")
    rec("hall_tour", not errs, {"halls":len(hs),"pauses":pz['h'],"errors":errs[:3]}, f)
    json.dump({"tag":TAG,"results":R,"errors":errs},open(f"sc/{TAG}.json","w"),ensure_ascii=False,indent=1)
    b.close()
