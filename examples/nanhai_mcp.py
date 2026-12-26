#!/usr/bin/env python3
"""Nanhai Data Port MCP server (stdio, stdlib only). Customer supplies own key via NANHAI_API_KEY."""
import json,os,sys,urllib.request,urllib.error
BASE=os.environ.get("NANHAI_BASE_URL","https://api.aaronalphax.com")
def call(method,path,body=None):
    req=urllib.request.Request(BASE+path,method=method,data=json.dumps(body).encode() if body else None,
      headers={"Content-Type":"application/json","User-Agent":"nanhai-data-port-mcp/1.0","Accept-Encoding":"identity","Connection":"close",**( {"Authorization":"Bearer "+os.environ["NANHAI_API_KEY"]} if os.environ.get("NANHAI_API_KEY") else {})})
    try:
        with urllib.request.urlopen(req,timeout=120) as r: return json.load(r)
    except urllib.error.HTTPError as e: return {"error":e.code,"body":e.read().decode()[:500]}
    except Exception as e: return {"error":"transport","body":str(e)[:300]}
TOOLS=[
 {"name":"list_models","description":"Inspect the gateway model catalogue (GET /v1/models). Listed IDs (wan3.0-video, wan3.0-video-prime, wan2.7-image-pro, Xing4.1-Preview) require written confirmation and testing before activation.","inputSchema":{"type":"object","properties":{}}},
 {"name":"chat","description":"Text chat via Xing4.1-Preview. Requires NANHAI_API_KEY.","inputSchema":{"type":"object","required":["prompt"],"properties":{"prompt":{"type":"string"},"max_tokens":{"type":"integer"}}}},
 {"name":"create_video","description":"Text-to-video job (async). Text only; image-to-video is not open.","inputSchema":{"type":"object","required":["prompt"],"properties":{"prompt":{"type":"string"},"model":{"type":"string","enum":["wan3.0-video","wan3.0-video-prime"]},"duration":{"type":"integer","enum":[4,5,6,8,10]},"aspect_ratio":{"type":"string"},"resolution":{"type":"string","enum":["720p","1080p"]}}}},
 {"name":"create_image","description":"Text-to-image job (async), wan2.7-image-pro.","inputSchema":{"type":"object","required":["prompt"],"properties":{"prompt":{"type":"string"},"aspect_ratio":{"type":"string"},"resolution":{"type":"string","enum":["1K","2K","4K"]}}}},
 {"name":"get_job","description":"Poll a video or image job.","inputSchema":{"type":"object","required":["kind","id"],"properties":{"kind":{"type":"string","enum":["videos","images"]},"id":{"type":"string"}}}}]
def run(name,a):
    if name=="list_models": return call("GET","/v1/models")
    if name=="chat": return call("POST","/v1/chat/completions",{"model":"Xing4.1-Preview","messages":[{"role":"user","content":a["prompt"]}],"max_tokens":a.get("max_tokens",512)})
    if name=="create_video": return call("POST","/v1/videos",{"model":a.get("model","wan3.0-video"),**{k:v for k,v in a.items() if k!="model"}})
    if name=="create_image": return call("POST","/v1/images",{"model":"wan2.7-image-pro",**a})
    if name=="get_job": return call("GET",f"/v1/{a['kind']}/{a['id']}")
    return {"error":"unknown tool"}
for line in sys.stdin:
    if not line.strip(): continue
    m=json.loads(line); i=m.get("id")
    if i is None: continue
    p=m.get("params",{})
    if m["method"]=="initialize": r={"protocolVersion":"2024-11-05","capabilities":{"tools":{}},"serverInfo":{"name":"nanhai-data-port","version":"1.0.0"}}
    elif m["method"]=="tools/list": r={"tools":TOOLS}
    elif m["method"]=="tools/call": r={"content":[{"type":"text","text":json.dumps(run(p["name"],p.get("arguments",{})))}]}
    elif m["method"]=="ping": r={}
    else: r={}
    print(json.dumps({"jsonrpc":"2.0","id":i,"result":r}),flush=True)
