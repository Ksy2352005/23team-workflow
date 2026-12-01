import os, re, json, sys, requests
B="https://webftp.miavalentina.hu/"
s=requests.Session(); s.verify="/root/.ccr/ca-bundle.crt"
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
        return r.status_code, j
if __name__=="__main__":
    code,j=call("listDirectory",{"path":sys.argv[1] if len(sys.argv)>1 else "/","showHidden":True})
    print(code)
    if isinstance(j,dict) and isinstance(j.get("data"),list):
        for f in j["data"]: print(("d " if f.get("isDirectory") else "f ")+f"{f.get('size',''):>10} {f.get('modificationDate','')} {f['name']}")
    else: print(json.dumps(j)[:800] if not isinstance(j,str) else j)
