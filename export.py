# Turns index.html into an MP4. Needs: pip install playwright, a Chromium, and ffmpeg.
import base64, pathlib, subprocess
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent
WAV = """async()=>{const ac=new OfflineAudioContext(2,48000*DUR,48000);score(ac);const b=await ac.startRendering();
const n=b.length,v=new DataView(new ArrayBuffer(44+n*4)),s=(o,x)=>[...x].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
s(0,'RIFF');v.setUint32(4,36+n*4,1);s(8,'WAVEfmt ');v.setUint32(16,16,1);v.setUint16(20,1,1);v.setUint16(22,2,1);v.setUint32(24,48000,1);v.setUint32(28,192000,1);v.setUint16(32,4,1);v.setUint16(34,16,1);s(36,'data');v.setUint32(40,n*4,1);
for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)v.setInt16(44+i*4+c*2,Math.max(-1,Math.min(1,d[i]*Math.min(1,(n-i)/48000)))*32000,1)}
return await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(new Blob([v]))})}"""
with sync_playwright() as p:
    browser = p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
    page = browser.new_page(); page.set_default_timeout(0)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script("window.EXPORT=true")
    page.goto((root / "index.html").as_uri())
    (root / "sound.wav").write_bytes(base64.b64decode(page.evaluate(WAV)))
    ff = subprocess.Popen(["ffmpeg","-v","error","-y","-f","image2pipe","-framerate","30","-i","-","-i",str(root/"sound.wav"),
        "-c:v","libx264","-crf","24","-maxrate","6M","-bufsize","12M","-pix_fmt","yuv420p",
        "-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart",str(root/"Happy_New_Year_2027.mp4")], stdin=subprocess.PIPE)
    for f in range(540):
        url = page.evaluate("t=>{drawAt(t);return document.getElementById('c').toDataURL('image/jpeg',.95)}", f/30)
        ff.stdin.write(base64.b64decode(url.split(",",1)[1]))
    ff.stdin.close()
    assert ff.wait() == 0 and not errors, errors
    browser.close()
