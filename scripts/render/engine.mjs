import {createCanvas,Path2D,GlobalFonts} from '@napi-rs/canvas';
GlobalFonts.registerFromPath('C:/Windows/Fonts/ariblk.ttf','Blk'); GlobalFonts.registerFromPath('C:/Windows/Fonts/arialbi.ttf','BI');
export const S=1000;
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
// noise
const P=new Uint8Array(512);{let s=7;const p=[...Array(256).keys()];for(let i=255;i>0;i--){s=(s*16807)%2147483647;const j=s%(i+1);[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)P[i]=p[i&255]}
const fade=t=>t*t*t*(t*(t*6-15)+10),lp=(a,b,t)=>a+(b-a)*t;
const gr=(h,x,y)=>{h&=7;const u=h<4?x:y,v=h<4?y:x;return((h&1)?-u:u)+((h&2)?-v:v)};
export function noise(x,y){const X=Math.floor(x)&255,Y=Math.floor(y)&255;x-=Math.floor(x);y-=Math.floor(y);const u=fade(x),v=fade(y),A=P[X]+Y,B=P[X+1]+Y;return lp(lp(gr(P[A],x,y),gr(P[B],x-1,y),u),lp(gr(P[A+1],x,y-1),gr(P[B+1],x-1,y-1),u),v)}
function edt(mask,w,h){const INF=1e12,f=new Float64Array(w*h);for(let i=0;i<w*h;i++)f[i]=mask[i]>127?INF:0;const n=Math.max(w,h),d=new Float64Array(n),v=new Int32Array(n),z=new Float64Array(n+1),g=new Float64Array(n);
 const one=m=>{let k=0;v[0]=0;z[0]=-INF;z[1]=INF;for(let q=1;q<m;q++){let s;do{const r=v[k];s=(g[q]+q*q-g[r]-r*r)/(2*q-2*r)}while(s<=z[k]&&--k>-1);k++;v[k]=q;z[k]=s;z[k+1]=INF}k=0;for(let q=0;q<m;q++){while(z[k+1]<q)k++;d[q]=(q-v[k])**2+g[v[k]]}};
 for(let x=0;x<w;x++){for(let y=0;y<h;y++)g[y]=f[y*w+x];one(h);for(let y=0;y<h;y++)f[y*w+x]=d[y]}
 for(let y=0;y<h;y++){for(let x=0;x<w;x++)g[x]=f[y*w+x];one(w);for(let x=0;x<w;x++)f[y*w+x]=Math.sqrt(d[x])}return f}
function blur(a,w,h,r){if(r<1)return a;let s=a,t=new Float32Array(w*h);for(let p=0;p<2;p++){for(let y=0;y<h;y++){let c=0;for(let x=-r;x<=r;x++)c+=s[y*w+Math.min(w-1,Math.max(0,x))];for(let x=0;x<w;x++){t[y*w+x]=c/(2*r+1);c+=s[y*w+Math.min(w-1,x+r+1)]-s[y*w+Math.max(0,x-r)]}}
 const u=new Float32Array(w*h);for(let x=0;x<w;x++){let c=0;for(let y=-r;y<=r;y++)c+=t[Math.min(h-1,Math.max(0,y))*w+x];for(let y=0;y<h;y++){u[y*w+x]=c/(2*r+1);c+=t[Math.min(h-1,y+r+1)*w+x]-t[Math.max(0,y-r)*w+x]}}s=u}return s}
const L=(()=>{const v=[-0.42,-0.62,0.72],m=Math.hypot(...v);return v.map(x=>x/m)})();
const H=(()=>{const v=[L[0],L[1],L[2]+1],m=Math.hypot(...v);return v.map(x=>x/m)})();
export class Scene{
 constructor(){this.c=createCanvas(S,S);this.x=this.c.getContext('2d');}
 bg(){const g=this.x.createRadialGradient(500,430,80,500,500,760);g.addColorStop(0,'#FBFBFB');g.addColorStop(1,'#E9EBED');this.x.fillStyle=g;this.x.fillRect(0,0,S,S)}
 ground(cx,cy,rx,ry,a=.35){const x=this.x;x.save();x.translate(cx,cy);x.scale(1,ry/rx);const g=x.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,`rgba(17,17,17,${a})`);g.addColorStop(.55,`rgba(17,17,17,${a*.45})`);g.addColorStop(1,'rgba(17,17,17,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,rx,0,7);x.fill();x.restore()}
 mask(o,pad=0){const c=createCanvas(S,S),x=c.getContext('2d');x.fillStyle='#fff';x.strokeStyle='#fff';x.lineCap=o.cap||'round';x.lineJoin='round';
  for(const d of [].concat(o.d)){const p=new Path2D(d);if(o.w){x.lineWidth=o.w;x.stroke(p)}else x.fill(p,o.rule||'nonzero')}
  if(o.clip){x.globalCompositeOperation='destination-in';x.fill(new Path2D(o.clip))} if(o.cut){x.globalCompositeOperation='destination-out';for(const d of [].concat(o.cut))x.fill(new Path2D(d))}
  const im=x.getImageData(0,0,S,S).data,m=new Uint8Array(S*S);for(let i=0;i<m.length;i++)m[i]=im[i*4+3];return m}
 part(o){const M=this.mask(o);let x0=S,y0=S,x1=0,y1=0;for(let y=0;y<S;y++)for(let x=0;x<S;x++)if(M[y*S+x]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<x0)return this;const pd=40;x0=Math.max(0,x0-pd);y0=Math.max(0,y0-pd);x1=Math.min(S-1,x1+pd);y1=Math.min(S-1,y1+pd);const w=x1-x0+1,h=y1-y0+1;
  const m=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)m[y*w+x]=M[(y+y0)*S+x+x0];
  const R=o.r??60,k=o.k??.8,D=edt(m,w,h);let Z=new Float32Array(w*h);
  for(let i=0;i<w*h;i++){const t=Math.min(1,D[i]/R);Z[i]=Math.sqrt(Math.max(0,1-(1-t)**2))*R*k}
  if(o.soft)Z=Float32Array.from(blur(Z,w,h,o.soft));
  const fo=o.folds||0,an=(o.fa??75)*Math.PI/180,ca=Math.cos(an),sa=Math.sin(an),fs=o.fs||1,sd=o.seed||0;
  if(fo)for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=(x+x0)/S,Y=(y+y0)/S;const wx=X+.06*noise(X*5+sd,Y*5),wy=Y+.06*noise(X*5,Y*5+sd+9);const u=(wx*ca+wy*sa),v=(-wx*sa+wy*ca);
   const n1=noise(u*3*fs+sd,v*11*fs+3),n2=noise(u*6*fs+20+sd,v*22*fs),amp=.45+.8*Math.max(0,noise(X*3+sd*2,Y*3+5)+.35);Z[y*w+x]+=fo*amp*((1-Math.abs(n1)*2)*9+(1-Math.abs(n2)*2)*3)}
  if(o.grooves){for(const g of o.grooves){const G=this.mask({d:g.d,w:g.w||4,cap:'butt'});const a=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)a[y*w+x]=G[(y+y0)*S+x+x0]/255;const b=blur(a,w,h,g.b??1);for(let i=0;i<w*h;i++)Z[i]-=b[i]*(g.z??4)}}
  // albedo
  const ac=createCanvas(S,S),ax=ac.getContext('2d');if(o.grad){const g=ax.createLinearGradient(...o.grad.p);o.grad.c.forEach(([t,c])=>g.addColorStop(t,c));ax.fillStyle=g}else ax.fillStyle=o.color;ax.fillRect(0,0,S,S);if(o.print){ax.save();o.print(ax);ax.restore()}
  const al=ax.getImageData(x0,y0,w,h).data;
  // contact shadow
  if(o.shadow!==0){const s=o.shadow??.35,sr=o.sr??12,a=new Float32Array(w*h);for(let i=0;i<w*h;i++)a[i]=m[i]/255;const b=blur(a,w,h,sr);const dst=this.x.getImageData(x0,y0,w,h),dd=dst.data,ox=Math.round(sr*.35),oy=Math.round(sr*.7);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const sx=x-ox,sy=y-oy;if(sx<0||sy<0)continue;const q=b[sy*w+sx]*s,i=(y*w+x)*4;if(this.under||dd[i+3]){dd[i]*=1-q;dd[i+1]*=1-q;dd[i+2]*=1-q}}this.x.putImageData(dst,x0,y0)}
  const dst=this.x.getImageData(x0,y0,w,h),dd=dst.data,spec=o.spec??.05,gl=o.gloss??12,amb=o.amb??.52,tx=o.tex,nb=o.nrm??1;
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(!m[i])continue;let gx=(Z[i+1]-Z[i-1])/2*nb,gy=(Z[i+w]-Z[i-w])/2*nb;const X=x+x0,Y=y+y0;
   if(tx=='knit'){gx+=.10*Math.sin(X*1.9)*Math.cos(Y*.9);gy+=.10*Math.cos(Y*1.9)}else if(tx=='rib'){gx+=.55*Math.sin(X*.9)}else if(tx=='ribh'){gy+=.5*Math.sin(Y*.8)}else if(tx=='mesh'){const a=Math.sin(X*.62+Y*.36),b=Math.sin(X*.62-Y*.36);gx+=.3*a*b;gy+=.22*Math.cos(Y*.72)*a}else if(tx=='rubber'){gx+=.16*noise(X*.5,Y*.5);gy+=.16*noise(X*.5+50,Y*.5)}else if(tx=='nylon'){gx+=.08*Math.sin(X*1.6);gy+=.12*Math.sin(Y*1.2)}
   const q=1/Math.hypot(gx,gy,1),nx=-gx*q,ny=-gy*q,nz=q;const df=Math.max(0,nx*L[0]+ny*L[1]+nz*L[2]);const rim=Math.max(0,nx*.75+ny*.15+nz*.1)*.10;const sp=Math.pow(Math.max(0,nx*H[0]+ny*H[1]+nz*H[2]),gl)*spec;
   const ao=.78+.22*Math.min(1,D[i]/(o.ao??10));const li=(amb+df*.66+rim)*ao;const j=i*4,al3=m[i]/255*(o.alpha??1);
   for(let c=0;c<3;c++){const base=al[j+c]+Math.max(0,11*(1-al[j+c]/110));let v=base*li+255*sp;v=Math.min(255,v);dd[j+c]=dd[j+c]*(1-al3)+v*al3}dd[j+3]=Math.max(dd[j+3],255*al3)}
  this.x.putImageData(dst,x0,y0);return this}
 // place layer onto studio background
 finish(shadowFn){const o=new Scene();o.bg();if(shadowFn)shadowFn(o);const x=o.x;x.shadowColor='rgba(17,17,17,.28)';x.shadowBlur=38;x.shadowOffsetY=20;x.drawImage(this.c,0,0);return o.c}
}
export const mir=d=>d; 
