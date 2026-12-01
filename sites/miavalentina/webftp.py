import os, re, json, sys, requests
B="https://webftp.miavalentina.hu/"
s=requests.Session(); s.verify="/root/.ccr/ca-bundle.crt"
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry
s.mount("https://", HTTPAdapter(max_retries=Retry(total=5, connect=5, read=0, backoff_factor=1.5, allowed_methods=None, status_forcelist=[])))  # network hiccups only
tok=re.search(r'name="csrf-token" content="([a-f0-9]+)"', s.get(B,timeout=30).text).group(1)
cfg={"host":"ftp.r3.websupport.sk","port":"22","remoteUsername":os.environ["MV_FTP_USER"],"password":os.environ["MV_FTP_PASS"],"authenticationModeName":"Password","initialDirectory":"/"}
def call(action, ctx):
    global tok
    for _ in range(2):
        body={"connectionType":"sftp","configuration":cfg,"actionName":action,"context":ctx}
        r=s.post(B+"application/api/api.php",data={"request":json.dumps(body),"csrf_token":tok},headers={"X-CSRF-TOKEN":tok},timeout=120)
        try: j=r.json()
        except Exception: return r.status_code, r.text[:500]
        if r.status_code==403 and isinstance(j,dict) and j.get("csrfToken"): tok=j["csrfToken"]; continue
        if isinstance(j,dict) and j.get("csrfToken"): tok=j["csrfToken"]
        return r.status_code, j
if __name__=="__main__":
    code,j=call("listDirectory",{"path":sys.argv[1] if len(sys.argv)>1 else "/","showHidden":True})
    print(code)
    if isinstance(j,dict) and isinstance(j.get("data"),list):
        for f in j["data"]: print(("d " if f.get("isDirectory") else "f ")+f"{f.get('size',''):>10} {f.get('modificationDate','')} {f['name']}")
    else: print(json.dumps(j)[:800] if not isinstance(j,str) else j)

def download_zip(base, items, out):
    c,j=call("downloadMultipleFiles",{"baseDirectory":base,"items":items})
    d=j.get("data") if isinstance(j,dict) else None
    if not isinstance(d,dict): raise SystemExit(f"{c} {j}")
    k,v=("downloadToken",d["downloadToken"]) if d.get("downloadToken") else ("fileKey",d["fileKey"])
    r=s.get(B+"application/api/download.php",params={k:v},headers={"X-CSRF-TOKEN":tok},stream=True,timeout=600)
    r.raise_for_status()
    with open(out,"wb") as f:
        for ch in r.iter_content(1<<16): f.write(ch)
    return r.headers.get("content-type")

import base64
def upload(local, remote):
    body={"connectionType":"sftp","configuration":cfg,"actionName":"uploadFileToNewDirectory","context":{"remotePath":remote}}
    hdr={"X-Monsta":base64.b64encode(json.dumps(body).encode()).decode(),"Content-Type":"application/octet-stream","X-CSRF-TOKEN":tok}
    r=s.post(B+"application/api/upload.php",data=open(local,"rb").read(),headers=hdr,timeout=300)
    try: j=r.json()
    except Exception: j=r.text[:300]
    if isinstance(j,dict) and j.get("csrfToken"): globals()['tok']=j["csrfToken"]
    if r.status_code!=200 or (isinstance(j,dict) and j.get("success") is False): raise SystemExit(f"upload {remote}: {r.status_code} {j}")
    return j

def delete(paths):  # list of (path, isDirectory)
    return call("deleteMultiple",{"pathsAndTypes":[[p,d] for p,d in paths]})

def login():
    c,j=call("testConnectAndAuthenticate",{"getServerCapabilities":True,"rememberLogin":False})
    if c!=200 or not j.get("success"): raise SystemExit(f"login failed {c}")
