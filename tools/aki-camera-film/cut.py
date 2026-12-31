"""Cuts the films of the first screen into one-second pieces (assets/film/wide and tall: init.mp4, 00.m4s ... 27.m4s), without
encoding them again. GitHub's servers send nothing of a large file until they have fetched all of it (half a minute for 20 MB);
a piece of 0.7 MB is there in under a second. Usage: python tools/aki-camera-film/cut.py <path of ffmpeg>"""
import os,struct,subprocess,sys,tempfile
R=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","..","aki-camera","assets","film"))
for k in("wide","tall"):
    t=os.path.join(tempfile.gettempdir(),f"aki-{k}.mp4");subprocess.run([sys.argv[1],"-v","error","-y","-i",os.path.join(R,f"aki-cam-{k}.mp4"),"-an","-c","copy","-movflags","frag_keyframe+empty_moov+default_base_moof",t],check=True)
    d=open(t,"rb").read();o=[];p=0
    while p<len(d):
        n=struct.unpack(">I",d[p:p+4])[0];n=struct.unpack(">Q",d[p+8:p+16])[0] if n==1 else n or len(d)-p;o.append((d[p+4:p+8].decode(),p,n));p+=n
    init=b"".join(d[a:a+n] for t_,a,n in o if t_ in("ftyp","moov"));parts=[]
    for i,(t_,a,n) in enumerate(o):
        if t_=="moof":assert o[i+1][0]=="mdat";parts.append(d[a:o[i+1][1]+o[i+1][2]])
    D=os.path.join(R,k);os.makedirs(D,exist_ok=True);open(os.path.join(D,"init.mp4"),"wb").write(init)
    for i,x in enumerate(parts):open(os.path.join(D,f"{i:02d}.m4s"),"wb").write(x)
    print(k,len(parts),"pieces, largest %.2f MB, first %.2f MB"%(max(map(len,parts))/1e6,len(parts[0])/1e6));assert len(parts)==28;os.remove(t)
