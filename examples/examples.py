#!/usr/bin/env python3
import json,os,sys,time,urllib.request
BASE="https://api.aaronalphax.com"
def call(m,p,b=None):
 r=urllib.request.Request(BASE+p,method=m,data=json.dumps(b).encode() if b else None,headers={"Content-Type":"application/json","User-Agent":"nanhai-examples/1.0","Accept-Encoding":"identity",**({"Authorization":"Bearer "+os.environ["NANHAI_API_KEY"]} if os.getenv("NANHAI_API_KEY") else {})})
 with urllib.request.urlopen(r,timeout=120) as x: return json.load(x)
c=sys.argv[1] if len(sys.argv)>1 else "models"
if c=="models": print(json.dumps(call("GET","/v1/models"),indent=2))
elif c=="chat": print(call("POST","/v1/chat/completions",{"model":"Xing4.1-Preview","messages":[{"role":"user","content":sys.argv[2]}]})["choices"][0]["message"]["content"])
elif c in ("video","image"):
 j=call("POST",f"/v1/{c}s",{"model":"wan3.0-video" if c=="video" else "wan2.7-image-pro","prompt":sys.argv[2],**({"duration":4,"resolution":"720p"} if c=="video" else {})})
 print(j)
 while j.get("status") not in ("completed","failed"):
  time.sleep(10); j=call("GET",j.get("poll") or f"/v1/{c}s/{j['id']}"); print(j.get("status"))
 print(j)
