// Gera os vídeos de anuncios.json: node gerar.js <pasta de saída> [--previa]
// Precisa de playwright, ffmpeg e piper. PIPER = comando do piper, VOZ = arquivo .onnx da voz.
const fs=require('fs'),path=require('path'),{execFileSync:x,spawn}=require('child_process'),{chromium}=require('playwright');
const out=path.resolve(process.argv[2]||'videos'),previa=process.argv.includes('--previa'),tmp=path.join(out,'.tmp'),FPS=24;
const {PIPER,VOZ}=process.env;if(!PIPER||!VOZ)throw Error('Defina PIPER e VOZ.');
const J=JSON.parse(fs.readFileSync(path.join(__dirname,'anuncios.json'),'utf8'));fs.mkdirSync(tmp,{recursive:true});
const partes=[];const add=(id,l,cor)=>{partes.push({id,l,cor});return id};
const videos=J.anuncios.flatMap(a=>{const corpo=[...a.corpo.map((l,i)=>add(`${a.id}-c${i}`,l,a.cor)),...J.fim.map((l,i)=>add(`${a.id}-f${i}`,l,a.cor))];
return a.ganchos.map((l,i)=>({nome:`${a.id}-${i+1}`,ids:[add(`${a.id}-g${i}`,l,a.cor),...corpo]}))});
const dur=f=>+x('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',f]);
(async()=>{
const som=async p=>{const w=path.join(tmp,p.id+'.wav');await new Promise((ok,no)=>{const q=spawn(PIPER,['-m',VOZ,'-f',w],{stdio:['pipe','ignore','ignore']});q.on('error',no).on('close',c=>c?no(Error('piper '+c)):ok());q.stdin.end(p.l.voz)});p.fala=dur(w);p.n=Math.ceil((p.fala+.22)*FPS);p.d=p.n/FPS;
x('ffmpeg',['-v','error','-y','-i',w,'-af',`loudnorm=I=-15:TP=-1.5,aresample=48000,apad,atrim=0:${p.d}`,'-ac','1',path.join(tmp,p.id+'.a.wav')])};const fs1=[...partes];await Promise.all([1,2,3].map(async()=>{for(let p;p=fs1.shift();)await som(p)}));
const b=await chromium.launch(),fila=[...partes];
await Promise.all(Array.from({length:4},async()=>{const pg=await b.newPage({viewport:{width:1080,height:1920}});pg.on('pageerror',e=>{throw e});
await pg.goto('file://'+path.join(__dirname,'cena.html'));await pg.evaluate(()=>Promise.all([document.fonts.load('800 80px Archivo'),document.fonts.load('600 80px Archivo')]));
const q=(p,t)=>pg.evaluate(([l,t,d,f,c])=>quadro(l,t,d,f,c),[p.l,t,p.d,p.fala,p.cor]);
for(let p;p=fila.shift();){if(previa){await q(p,p.d-.1);await pg.screenshot({path:path.join(out,p.id+'.png')});continue}
const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',FPS,'-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-threads','1',path.join(tmp,p.id+'.mp4')],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<p.n;i++){await q(p,i/FPS);const s=await pg.screenshot({type:'jpeg',quality:92});if(!ff.stdin.write(s))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();await new Promise((r,j)=>ff.on('close',c=>c?j(Error('ffmpeg '+c)):r()))}}));await b.close();
if(previa)return;
for(const v of videos){const L=e=>{const f=path.join(tmp,v.nome+e+'.txt');fs.writeFileSync(f,v.ids.map(i=>`file '${i}${e}'`).join('\n'));return f};
x('ffmpeg',['-v','error','-y','-f','concat','-i',L('.mp4'),'-f','concat','-i',L('.a.wav'),'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart',path.join(out,v.nome+'.mp4')]);console.log(v.nome,dur(path.join(out,v.nome+'.mp4')).toFixed(1)+' s')}
})().catch(e=>{console.error(e);process.exit(1)});
