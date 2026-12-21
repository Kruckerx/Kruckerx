#!/usr/bin/env python3
"""Upload a video to YouTube (Shorts). Credentials come from the directory in YT_CRED_DIR
(files .yt_id .yt_secret .yt_tok) — never stored in the repo.
usage: yt_upload.py video.mp4 "title" "description" [private|public|unlisted] [publishAt ISO8601]"""
import sys,os,json,urllib.request,urllib.parse
D=os.environ.get('YT_CRED_DIR','/tmp/claude-0/s/564765472894/scratchpad')
rd=lambda n:open(os.path.join(D,n)).read().strip()
def token():
    t=json.loads(rd('.yt_tok'))
    d=urllib.parse.urlencode({"client_id":rd('.yt_id'),"client_secret":rd('.yt_secret'),"refresh_token":t['refresh_token'],"grant_type":"refresh_token"}).encode()
    return json.load(urllib.request.urlopen(urllib.request.Request("https://oauth2.googleapis.com/token",d)))['access_token']
def upload(path,title,desc,privacy='private',publish_at=None):
    st={"privacyStatus":privacy,"selfDeclaredMadeForKids":False}
    if publish_at: st.update(privacyStatus='private',publishAt=publish_at)
    meta={"snippet":{"title":title[:100],"description":desc,"categoryId":"24","defaultLanguage":"pt-BR"},"status":st}
    tk=token(); size=os.path.getsize(path)
    r=urllib.request.Request("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",json.dumps(meta).encode(),
      {"Authorization":"Bearer "+tk,"Content-Type":"application/json; charset=UTF-8","X-Upload-Content-Type":"video/mp4","X-Upload-Content-Length":str(size)})
    url=urllib.request.urlopen(r).headers['Location']
    r=urllib.request.Request(url,open(path,'rb').read(),{"Content-Type":"video/mp4"},method='PUT')
    return json.load(urllib.request.urlopen(r))
if __name__=='__main__':
    a=sys.argv; o=upload(a[1],a[2],a[3],a[4] if len(a)>4 else 'private',a[5] if len(a)>5 else None)
    print(o['id'],o['status'])
