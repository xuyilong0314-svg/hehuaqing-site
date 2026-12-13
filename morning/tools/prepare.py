"""Build one public edition, with an allowlisted schema. Run in a clean staging folder."""
import json, hashlib, sys, os, datetime as dt, re, html, argparse
from pathlib import Path
from urllib.parse import urlparse
cn=dt.timezone(dt.timedelta(hours=8))
zero=dt.date(2026,12,13)
def need(b,msg):
    if not b: raise ValueError(msg)
def allowed(d,keys,extras=''):
    need(isinstance(d,dict) and set(keys.split())<=set(d)<=set((keys+' '+extras).split()),'invalid fields: '+keys)
def date(s):
    x=dt.date.fromisoformat(s)
    need(x.isoformat()==s and x>=zero,'bad date')
    return x
def text(s,maxlen=2200):
    need(isinstance(s,str) and 0<len(s.strip())<=maxlen and not re.search(r'[<>\x00-\x08]|/Users/|/private/|[\w.]+@[\w.]+\.|(?<!\d)1[3-9]\d{9}(?!\d)|(?:token|api.key|password)\s*[:=]|身份证号|患者姓名|个人档案|私密笔记|聊天记录|[何]华清亲笔|[何]华清本人观点|\bsk-[a-z0-9]{16,}',s,re.I),'unsafe or empty string')
def refs(a):
    need(isinstance(a,list) and len(a)<=12,'refs')
    for pair in a:
        need(isinstance(pair,list) and len(pair)==2,'[label,url]')
        n,u=pair;text(n,100);text(u,1000);p=urlparse(u)
        need(p.scheme=='https' and p.hostname and '.' in p.hostname and not p.username and not p.password and not p.port and not re.search(r'\s|[\\"]|(?:token|auth|key|code|secret)=',u,re.I),'public HTTPS references only')
def para(x,extra=''):
    allowed(x,'title text refs',extra);text(x['title'],90);text(x['text']);refs(x['refs'])
def validate(j):
    v2=j.get('layout')=='digest-v2'
    if v2:
        allowed(j,'layout date time no title lead topics briefs feature model signals quiz closing reviews week month','edition chart fixes')
    else:
        allowed(j,'date time no title lead facts topics briefs feature model signals quiz closing reviews month','edition chart fixes')
    day=date(j['date']);now=dt.datetime.now(cn)
    need((day-zero).days+1==j['no'] and day<=now.date(),'issue number or future date')
    need(re.fullmatch(r'([01]\d|2[0-3]):[0-5]\d',j['time']) and (day<now.date() or j['time']<=now.strftime('%H:%M')),'invalid cutoff')
    text(j['title'],45);text(j['lead'],180);text(j['closing'],160)
    if 'edition' in j:text(j['edition'],12)
    need(1<=len(j['topics'])<=9 and (v2 or len(j['facts'])==3),'edition topics / facts')
    if v2:
        need(len(j['briefs'])==5 and len(j['signals'])==3,'v2 requires five stories and three signals')
        need(j['title']==j['briefs'][0]['title'] and j['lead']==j['briefs'][0]['text'],'masthead must match top story')
        need(len({x['title'].strip() for x in j['briefs']})==5,'duplicate headline')
        need(isinstance(j['week'],list) and (day.weekday()!=6 or j['week']),'Sunday review')
        need(isinstance(j['month'],list) and ((day+dt.timedelta(days=1)).day!=1 or j['month']),'month-end review')
        need(any(x['refs'] for x in j['feature']['sections']),'long read needs evidence')
        need(not re.search(r'私人(?:晨报|试刊|原报)|/Users/|私人课程建议|原始作答记录|private[.]json|file://',json.dumps(j,ensure_ascii=False),re.I),'personal content in public edition')
    for s in j.get('facts',[])+j['topics']:text(s,85)
    need(1<=len(j['briefs'])<=6 and 1<=len(j['signals'])<=4,'count')
    for x in j['briefs']:para(x,'tag');text(x['tag'],16);need(x['refs'],'brief missing sources')
    f=j['feature'];allowed(f,'title sections');text(f['title'],70);need(1<=len(f['sections'])<=10,'essay length')
    for x in f['sections']+j['signals']+j['month']+j.get('week',[])+j.get('fixes',[]):para(x)
    para(j['model'],'name');text(j['model']['name'],28)
    q=j['quiz'];allowed(q,'question due yes no verdict refs','result');refs(q['refs'])
    need(date(q['due'])>day and q['refs'],'quiz verification')
    for k in ['question','yes','no','verdict']:text(q[k])
    for r in j['reviews']:
        allowed(r,'date text refs');need(date(r['date'])<day,'retrospective');text(r['text']);refs(r['refs']);need(r['refs'],'results need citations')
    if 'result' in q:
        r=q['result'];allowed(r,'text refs');text(r['text']);refs(r['refs']);need(r['refs'] and now.date()>=date(q['due']),'premature')
    if 'chart' in j:
        import math
        c=j['chart'];allowed(c,'title unit labels values refs');refs(c['refs']);need(c['refs'],'graph source');text(c['title'],90);text(c['unit'],20)
        need(1<=len(c['values'])==len(c['labels'])<=12,'graph')
        for v,l in zip(c['values'],c['labels']):text(l,25);need(type(v) in (float,int) and math.isfinite(v) and v>=0,'value')
    need(len(json.dumps(j,ensure_ascii=False).encode())<50000,'size')
    return day
def dumps(obj):return json.dumps(obj,ensure_ascii=False,separators=(',',':'))+'\n'
def shell(j=None):
    esc=html.escape
    title='何华清的世界晨报'; url='https://www.hehuaqing.com/morning/'
    desc='一日，一世界。先读今天的五件事，再看一次深度解读，留下你的独立判断。'
    fallback='正在读取本期…'
    if j:
        title=esc(j['title'])+' · '+title+' · '+j['date'];url+=j['date']+'/';desc=esc(j['lead'])
        fallback=esc(j['date']+'　'+j['title'])+'<p>'+desc+'</p>'
        if j.get('layout')=='digest-v2':
            fallback+='<noscript><ol>'+''.join('<li>'+esc(x['title'])+'<p>'+esc(x['text'])+'</p>'+' '.join('<a rel="noreferrer noopener" href="'+esc(u)+'">'+esc(n)+'</a>' for n,u in x['refs'])+'</li>' for x in j['briefs'])+'</ol></noscript>'
    return f"""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title><meta name="description" content="{desc}"><meta name="generator" content="AI 辅助采编 · 世界晨报"><meta name="referrer" content="no-referrer"><meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#f8f6ef"><link rel="canonical" href="{url}">
<meta property="og:type" content="article"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:url" content="{url}"><meta property="og:image" content="https://www.hehuaqing.com/assets/paper-orbit.jpg"><link rel="icon" href="/site-icon.svg">
<link rel="stylesheet" href="/morning/paper.css?v=20261213c"><link rel="stylesheet" href="/morning/mine.css?v=20261213c"><script defer type="module" src="/morning/reader.js?v=20261213c"></script>
</head><body><div id="paper"><main class="waiting"><a href="/#home">何华清书房</a><h1>世界晨报</h1>{fallback}<p>AI 辅助采编</p><noscript>请启用 JavaScript 阅读交互版。</noscript></main></div></body></html>
"""
def emit(path,s):
    if not path.exists() or path.read_text()!=s:
        path.parent.mkdir(parents=True,exist_ok=True);tmp=path.with_suffix('.pending');tmp.write_text(s);os.replace(tmp,path)
def build(root,j,override=False):
    day=validate(j);stamp=j['date'];q=j['quiz']
    idx=root/'archive.json'
    a=json.loads(idx.read_text()) if idx.exists() else []
    need(isinstance(a,list),'archive')
    raw=dumps(j);rev=hashlib.sha256(raw.encode()).hexdigest()[:16]
    prior=next((x for x in a if x['date']==stamp),None)
    if prior and prior['rev']!=rev:need(override or prior.get('edition')=='数据简版' and j.get('edition')!='数据简版','already published, explicit correction required')
    e={k:j[k] for k in ('date','title','topics','no','time')}
    e.update(question=q['question'],due=q['due'],rev=rev,edition=j.get('edition','晨读'),model=j['model']['name'])
    if 'result' in q:e['result']=q['result']
    if prior and 'result' in prior and 'result' not in e:e['result']=prior['result']
    a=[e]+[x for x in a if x['date']!=stamp]
    for r in j['reviews']:
        old=next((x for x in a if x['date']==r['date']),None)
        need(old and old['due']<=stamp,'review needs a past issue due for verification')
        old['result']={'text':r['text'],'refs':r['refs'],'on':stamp}
    a.sort(key=lambda x:x['date'],reverse=True)
    emit(root/stamp/'issue.json',raw);emit(root/stamp/'index.html',shell(j))
    if not (root/'index.html').exists():emit(root/'index.html',shell())
    emit(idx,dumps(a))
    print('OK',stamp,rev,len(a),'issues',file=sys.stderr)
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('file',type=Path);p.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[1]);p.add_argument('--replace',action='store_true')
    z=p.parse_args();build(z.root,json.loads(z.file.read_text()),z.replace)
