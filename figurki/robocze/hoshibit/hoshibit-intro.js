// Hoshibit logo intro "5E": the star hops over the letters like over keys and lights them up (the owner's pick, 2027-01-02).
// HoshibitIntro.play(canvas, {audio: AudioContext, sound: AudioBuffer of hoshibit-intro.wav}) -> Promise, done after 3.4 s
// HoshibitIntro.frame(canvas, t) draws one moment; t >= 3.4 = the plain logo. The canvas needs a CSS size; any shape, the logo is centred.
// The star lands at 1.5 s. Without `sound` it plays silently. Browsers let sound start only after a tap.
const HoshibitIntro=(()=>{
const BLUE='#5ad2ff',PINK='#ff6096',GOLD='#ffd84a',WHITE='#ffffff',NIGHT='#24124f',GHOST='#3d2580';
const r3=(a,n)=>Array(n).fill(a);
const GL={H:[...r3('##...##',3),...r3('#######',2),...r3('##...##',4)],O:['.#####.','#######',...r3('##...##',5),'#######','.#####.'],
S:['.######','#######','##.....','######.','.######','.....##','.....##','#######','######.'],I:['####','####',...r3('.##.',5),'####','####'],
B:['######.','#######','##...##','######.','######.','##...##','##...##','#######','######.'],T:['######','######',...r3('..##..',7)]};
const STAR=['....#....','.c..#..p.','....#....','...###...','####W####','...###...','....#....','.p..#..c.','....#....'];
const G=[]; // glyphs: {x,y,w,h,cells}; number 8 is the star
const add=(rows,x,y,ink)=>{const g={x,y,w:rows[0].length,h:rows.length,cells:[]};rows.forEach((r,j)=>[...r].forEach((c,i)=>{if(c!='.')g.cells.push({x:x+i,y:y+j,c:ink(c),g:G.length})}));G.push(g)};
let px=0;for(const c of 'HOSHI'){add(GL[c],px,0,()=>BLUE);px+=GL[c][0].length+2}
px=0;for(const c of 'BIT'){add(GL[c],px,13,()=>PINK);px+=GL[c][0].length+2}
add(STAR,28,13,c=>({'#':GOLD,W:WHITE,p:PINK,c:BLUE})[c]);
const S=G[8],LET=G.slice(0,8),CELLS=LET.flatMap(g=>g.cells);
const H=1.5,END=3.4; // every animation and every sound has its main hit at 1.5 s, so any two fit together
const rnd=n=>{const v=Math.sin(n*127.1+11.7)*43758.5453;return v-Math.floor(v)};
const cl=v=>Math.max(0,Math.min(1,v)),seg=(t,a,b)=>cl((t-a)/(b-a));
const out=v=>1-(1-v)**3,io=v=>v<.5?4*v*v*v:1-(-2*v+2)**3/2,back=v=>1+2.7*(v-1)**3+1.7*(v-1)**2;
const mix=(a,b,k)=>{const p=i=>Math.round(parseInt(a.substr(i,2),16)*(1-k)+parseInt(b.substr(i,2),16)*k);return `rgb(${p(1)},${p(3)},${p(5)})`};

let g2,sz,ox,oy,shx=0,shy=0;
const P=(x,y,c,a=1,w=1,h=1)=>{if(a<=0||w<=0||h<=0)return;const l=Math.round((x+shx)*sz),t=Math.round((y+shy)*sz),r=Math.round((x+shx+w)*sz),b=Math.round((y+shy+h)*sz);g2.globalAlpha=Math.min(1,a);g2.fillStyle=c;g2.fillRect(ox+l,oy+t,Math.max(1,r-l),Math.max(1,b-t))};
// a whole glyph moved by dx,dy and stretched round its middle (by=1: round its foot)
const glyph=(g,dx=0,dy=0,sx=1,sy=1,o={})=>{const cx=g.x+g.w/2,cy=o.foot?g.y+g.h:g.y+g.h/2;for(const c of g.cells)P(cx+(c.x-cx)*sx+dx,cy+(c.y-cy)*sy+dy,o.c||(o.k?mix(c.c,o.to||WHITE,o.k):c.c),o.a??1,sx,sy)};
const star=(cx,cy,s=1,o={})=>glyph(S,cx-32.5,cy-17.5,s*(o.turn??1),s,o);
const sparks=(t,t0,x,y,n,seed,pow=16,cols=[GOLD,WHITE,PINK,BLUE])=>{const u=t-t0;if(u<0||u>.8)return;for(let i=0;i<n;i++){const a=rnd(seed+i)*6.28,v=pow*(.4+rnd(seed+i+50)*.8),e=out(u/.8);P(x+Math.cos(a)*v*e-.5,y+Math.sin(a)*v*e+9*u*u-.5,cols[i%cols.length],1-u/.8)}};
const ring=(t,t0,x,y,R,c=WHITE,d=.45)=>{const u=(t-t0)/d;if(u<0||u>1)return;const n=64,r=R*out(u);for(let i=0;i<n;i++)P(x+Math.cos(i/n*6.283)*r-.5,y+Math.sin(i/n*6.283)*r-.5,c,(1-u)*.9)};
const twinkle=(t,t0=H+.1)=>{const u=t-t0;if(u<0)return;[[-4,-3],[43,4],[24,26],[-5,19],[44,21],[18,-5]].forEach(([x,y],i)=>{const v=(u-i*.18)/.5;if(v>0&&v<1){const a=Math.sin(v*3.14);P(x,y,WHITE,a);if(a>.5){P(x-1,y,GOLD,a);P(x+1,y,GOLD,a);P(x,y-1,GOLD,a);P(x,y+1,GOLD,a)}}})};
const bounce=(t,t0,h)=>{const u=t-t0;if(u<0)return 0;if(u<.26)return-h*Math.sin(u/.26*3.14);if(u<.42)return-h*.3*Math.sin((u-.26)/.16*3.14);return 0};
const logo=()=>G.forEach(g=>glyph(g));
const JUMP=[.15,.3,.45,.6,.75,1.02,1.16,1.3];
const scene=t=>{
 const top=LET.map(g=>[g.x+g.w/2,g.y-4.5]);
 LET.forEach((g,i)=>{const u=t-JUMP[i];if(u<0)glyph(g,0,0,1,1,{c:GHOST});else{const q=u<.24?Math.sin(u/.24*3.14):0;glyph(g,0,0,1+q*.1,1-q*.25,{foot:1,k:Math.max(0,1-u/.18)})}sparks(t,JUMP[i],top[i][0],top[i][1]+4,5,i*9,7,[GOLD,WHITE])});
 let i=JUMP.findIndex(j=>t<j),x,y;if(t>=H){x=32.5;y=17.5+bounce(t,H,2.5)}else{const ti=i<0?H:JUMP[i],t0=i==0?-.12:i<0?JUMP[7]:JUMP[i-1],A=i==0?[-10,-4]:i<0?top[7]:top[i-1],B=i<0?[32.5,17.5]:top[i],u=seg(t,t0,ti);x=A[0]+(B[0]-A[0])*u;y=A[1]+(B[1]-A[1])*u-(i==5?7:6)*4*u*(1-u)}
 star(x,y);sparks(t,H,32.5,21,14,77);twinkle(t,H+.15)};
const frame=(cv,t)=>{const r=Math.min(3,devicePixelRatio||1),w=Math.round(cv.clientWidth*r),h=Math.round(cv.clientHeight*r);if(!w||!h)return;if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}
 g2=cv.getContext('2d');sz=Math.max(1,Math.floor(Math.min(w/50,h/36)));ox=Math.round((w-40*sz)/2);oy=Math.round((h-22*sz)/2);g2.globalAlpha=1;g2.fillStyle=NIGHT;g2.fillRect(0,0,w,h);if(t>=END)logo();else scene(t);g2.globalAlpha=1};
const play=(cv,{audio,sound}={})=>{if(audio&&sound){const s=audio.createBufferSource();s.buffer=sound;s.connect(audio.destination);s.start()}
 const t0=performance.now()+(audio?.outputLatency||0)*1000;return new Promise(ok=>{const go=n=>{const t=Math.max(0,(n-t0)/1000);frame(cv,t);t<END?requestAnimationFrame(go):ok()};requestAnimationFrame(go)})};
return{play,frame,END}})();
