import {Scene} from './engine.mjs';
const lum=c=>{const n=[1,3,5].map(i=>parseInt(c.substr(i,2),16));return(n[0]*.3+n[1]*.59+n[2]*.11)};
export const sh=(c,f)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(c.substr(i,2),16)*f))).toString(16).padStart(2,'0')).join('');
export const ink=c=>lum(c)>130?'#20242A':'#FFFFFF';
export const A='#F36B32';
// SPORTLINE mark: three slanted bars
export function mark(x,cx,cy,s,c,acc=A){if(globalThis.__or)acc=c;x.save();x.translate(cx,cy);x.scale(s,s);[[0,30,acc],[14,22,c],[28,14,c]].forEach(([o,l,k])=>{x.fillStyle=k;x.beginPath();x.moveTo(o-14,10);x.lineTo(o-14+7,10);x.lineTo(o-14+7+l*.45,10-l);x.lineTo(o-14+l*.45,10-l);x.fill()});x.restore()}
export function word(x,t,cx,cy,s,c,f='BI',al='center'){x.save();x.fillStyle=c;x.font=`${s}px ${f}`;x.textAlign=al;x.textBaseline='middle';x.fillText(t,cx,cy);x.restore()}
const K={tex:'knit',spec:.02};
export function tee(c,{long=0,fit=0,acc=null,print=0,tank=0,dy=0}={}){const s=new Scene(),f=fit*26;
 // inside back neck
 s.part({d:tank?'M395 178 Q500 150 605 178 Q590 300 500 312 Q410 300 395 178Z':'M395 178 Q500 150 605 178 Q590 262 500 268 Q410 262 395 178Z',color:sh(c,.62),r:30,k:.2,...K});
 const hem=long?850:840;
 const sl=tank?[]:long?[`M338 196 C262 214 236 262 222 340 C200 470 176 620 158 786 Q190 806 236 800 C262 660 300 520 344 430Z`,`M662 196 C738 214 764 262 778 340 C800 470 824 620 842 786 Q810 806 764 800 C738 660 700 520 656 430Z`]
  :[`M338 194 C268 214 232 250 206 314 C182 372 160 420 146 470 Q196 508 262 516 C290 470 316 430 348 400Z`,`M662 194 C732 214 768 250 794 314 C818 372 840 420 854 470 Q804 508 738 516 C710 470 684 430 652 400Z`];
 sl.forEach((d,i)=>s.part({d,color:acc||c,r:54,k:.62,folds:.8,fa:i?118:62,seed:i*3+1,soft:3,grooves:long?[{d:i?'M762 772 L846 758':'M238 772 L154 758',w:3,z:3}]:[{d:i?'M744 498 Q806 488 846 452':'M256 498 Q194 488 154 452',w:3,z:3}],...K}));
 const body=tank?`M372 176 C366 260 346 320 300 372 C ${300+f} 520 ${290+f} 700 ${282} ${hem} Q500 ${hem+30} 718 ${hem} C ${710-f} 700 ${700-f} 520 700 372 C654 320 634 260 628 176 L586 170 C580 262 548 300 500 302 C452 300 420 262 414 170Z`
  :`M392 172 C366 184 344 190 330 198 C308 270 ${300+f*.4} 360 ${304+f} 480 C ${300+f} 620 ${286+f*.3} 740 284 ${hem} Q500 ${hem+30} 716 ${hem} C ${714-f*.3} 740 ${700-f} 620 ${696-f} 480 C ${700-f*.4} 360 692 270 670 198 C656 190 634 184 608 172 C592 250 552 274 500 276 C448 274 408 250 392 172Z`;
 s.part({d:body,color:c,r:90,k:.5,folds:1,fa:80,seed:4+fit+tank*3,soft:4,sr:9,shadow:.3,grooves:[{d:`M284 ${hem-18} Q500 ${hem+12} 716 ${hem-18}`,w:3,z:3}],...K,print:x=>{const k=ink(c);if(print==1){word(x,'SPORTLINE',500,420,50,k)}else if(print==2){x.globalAlpha=.95;mark(x,500,450,4.2,k)}else if(print==3){x.fillStyle=A;x.beginPath();x.moveTo(270,600);x.lineTo(730,470);x.lineTo(730,500);x.lineTo(270,630);x.fill();x.fillStyle=k;x.beginPath();x.moveTo(270,650);x.lineTo(730,520);x.lineTo(730,532);x.lineTo(270,662);x.fill()}else mark(x,606,352,1.15,k)}});
 s.part({d:tank?'M414 170 C420 262 452 300 500 302 C548 300 580 262 586 170':'M394 172 C410 250 448 272 500 274 C552 272 590 250 606 172',w:tank?10:17,cap:'butt',color:acc||sh(c,.93),r:8,k:.7,sr:4,tex:'rib',spec:.02});
 if(tank)[['M372 176 C366 260 346 320 302 370'],['M628 176 C634 260 654 320 698 370']].forEach(([d])=>s.part({d,w:9,color:sh(c,.93),r:5,k:.7,sr:3,shadow:.2}));
 return s.finish()}
export function hoodie(c,{zip=0,acc=null,off=0,s=new Scene(),fin=1,print=1}={}){
 s.part({d:'M392 168 C396 92 450 62 500 62 C550 62 604 92 608 168 C600 240 560 262 500 264 C440 262 400 240 392 168Z',color:sh(c,.5),r:40,k:.25,...K});
 ['M326 214 C246 238 212 300 196 392 C176 520 166 650 156 786 Q196 812 248 800 C272 660 306 540 350 460Z','M674 214 C754 238 788 300 804 392 C824 520 834 650 844 786 Q804 812 752 800 C728 660 694 540 650 460Z'].forEach((d,i)=>{s.part({d,color:acc||c,r:60,k:.72,folds:1.5,fa:i?105:75,seed:i*5+2,soft:4,...K});
  s.part({d:i?'M748 792 Q800 808 850 780 L846 846 Q802 866 756 854Z':'M252 792 Q200 808 150 780 L154 846 Q198 866 244 854Z',color:sh(acc||c,.95),r:26,k:.6,tex:'rib',spec:.01,sr:5})});
 s.part({d:'M386 196 C350 204 330 210 318 220 C296 300 298 420 298 520 C298 640 288 740 290 816 Q500 842 710 816 C712 740 702 640 702 520 C702 420 704 300 682 220 C670 210 650 204 614 196 C590 260 550 280 500 282 C450 280 410 260 386 196Z',color:c,r:100,k:.55,folds:1.35,fa:82,seed:9,soft:5,sr:12,...K,print:x=>{if(print)zip?mark(x,610,420,1.3,ink(c)):word(x,'SPORTLINE',500,520,56,ink(c));}});
 s.part({d:'M292 806 Q500 834 708 806 L704 874 Q500 900 296 874Z',color:sh(c,.95),r:26,k:.6,tex:'rib',spec:.01,sr:5});
 s.part({d:zip?['M312 800 L350 620 L470 600 L478 806Z','M688 800 L650 620 L530 600 L522 806Z']:'M330 790 L384 610 Q500 594 616 610 L670 790 Q500 812 330 790Z',color:c,r:30,k:.35,folds:.8,seed:3,soft:2,sr:6,shadow:.32,...K});
 // hood
 s.part({d:'M352 214 C340 120 400 46 500 44 C600 46 660 120 648 214 C640 262 590 296 536 318 Q500 330 464 318 C410 296 360 262 352 214Z M418 176 C424 220 462 262 500 276 C538 262 576 220 582 176 C580 118 548 92 500 92 C452 92 420 118 418 176Z',rule:'evenodd',color:c,r:46,k:.8,folds:1,fa:60,seed:12,soft:3,sr:10,...K});
 if(zip){s.part({d:'M500 290 L500 872',w:12,cap:'butt',color:'#3A3F46',r:4,k:.8,sr:4,tex:'ribh',spec:.3});s.part({d:'M494 300 L506 300 L508 344 L492 344Z',color:A,r:5,k:.7,sr:4,spec:.3})}
 [['M462 296 C458 350 452 380 456 424',0],['M538 296 C542 350 548 376 542 412',1]].forEach(([d])=>s.part({d,w:8,color:ink(c)=='#FFFFFF'?'#E8EAEC':'#20242A',r:4,k:1,sr:4}));
 return fin?s.finish():s}
export function pants(c,{jog=0,stripe=null,s=new Scene(),fin=1,short=0,wide=0}={}){
 const y=short?560+short:900, L=short?`M316 120 C300 260 ${270-wide} 400 ${236-wide} ${y-8} Q340 ${y+28} 478 ${y+6} C486 480 496 430 500 396Z`:`M322 116 C304 260 300 420 304 560 C308 700 ${jog?332:326} 800 ${jog?346:330} ${jog?846:y} Q398 ${jog?866:y+16} ${jog?446:456} ${jog?850:y+2} C462 700 480 540 500 392Z`;
 const R=L.replace(/(-?[\d.]+) (-?[\d.]+)/g,(m,a,b)=>`${1000-a} ${b}`);
 [[L,0],[R,1]].forEach(([d,i])=>s.part({d:d.replace('Z',' L500 116Z'),color:c,r:80,k:.62,folds:short?1.1:1.35,fa:i?98:82,seed:i*4+2,soft:4,...K,sr:8,grooves:[{d:i?'M648 170 C664 220 690 240 704 250':'M352 170 C336 220 310 240 296 250',w:4,z:5},...(short?[{d:i?`M522 ${y-14} Q660 ${y+8} ${764+wide} ${y-28}`:`M478 ${y-14} Q340 ${y+8} ${236-wide} ${y-28}`,w:3,z:3}]:[])],
  print:x=>{if(stripe){x.strokeStyle=stripe;x.lineWidth=16;x.beginPath();if(short){i?(x.moveTo(672,120),x.bezierCurveTo(690,260,722+wide,400,748+wide,y+10)):(x.moveTo(328,120),x.bezierCurveTo(310,260,278-wide,400,252-wide,y+10))}else i?(x.moveTo(668,120),x.bezierCurveTo(688,300,688,500,682,620),x.lineTo(654,880)):(x.moveTo(332,120),x.bezierCurveTo(312,300,312,500,318,620),x.lineTo(346,880));x.stroke()}if(i)mark(x,short?690+wide*.7:640,short?y-70:330,1.1,ink(c))}}));
 if(jog)['M340 838 Q398 862 452 842 L446 902 Q396 918 350 900Z','M660 838 Q602 862 548 842 L554 902 Q604 918 650 900Z'].forEach(d=>s.part({d,color:sh(c,.95),r:22,k:.6,tex:'rib',sr:5,spec:.01}));
 s.part({d:'M314 92 Q500 76 686 92 L690 148 Q500 164 310 148Z',color:sh(c,.95),r:24,k:.55,tex:'rib',sr:6,spec:.01});
 [['M478 140 C470 190 462 220 466 262'],['M522 140 C530 186 540 210 532 246']].forEach(([d])=>s.part({d,w:7,color:ink(c)=='#FFFFFF'?'#E8EAEC':'#20242A',r:4,k:1,sr:4}));
 if(short){const n=new Scene();n.x.translate(-60,60);n.x.scale(1.12,1.12);n.x.drawImage(s.c,0,120);return n.finish()}
 return fin?s.finish():s}
export function leggings(c,{panel=null,s=new Scene(),fin=1}={}){
 const L='M366 110 C340 220 330 320 346 440 C358 540 364 600 372 680 C382 770 394 850 400 912 Q428 922 456 912 C464 800 478 690 480 600 C484 500 492 430 500 372Z',R=L.replace(/(-?[\d.]+) (-?[\d.]+)/g,(m,a,b)=>`${1000-a} ${b}`);
 [[L,0],[R,1]].forEach(([d,i])=>s.part({d:d.replace('Z',' L500 110Z'),color:c,r:75,k:.85,folds:.28,fa:i?20:160,seed:i*4+2,soft:4,tex:'nylon',spec:.14,gloss:10,sr:8,grooves:[{d:i?'M600 112 C640 260 628 420 600 600 C592 700 584 800 574 914':'M400 112 C360 260 372 420 400 600 C408 700 416 800 426 914',w:2.5,z:2.5}],
  print:x=>{if(panel){x.fillStyle=panel;x.beginPath();const f=a=>i?1000-a:a;x.moveTo(f(300),180);x.bezierCurveTo(f(400),300,f(372),460,f(400),600);x.bezierCurveTo(f(404),700,f(414),820,f(420),930);x.lineTo(f(360),930);x.lineTo(f(300),600);x.fill()}if(!i)mark(x,panel?430:396,820,.8,ink(c))}}));
 s.part({d:'M372 78 Q500 68 628 78 C636 110 644 150 648 190 Q500 222 352 190 C356 150 364 110 372 78Z',color:sh(c,.97),r:40,k:.6,tex:'nylon',spec:.12,gloss:10,sr:5,shadow:.25,print:x=>word(x,'SPORTLINE',500,108,17,ink(c))});
 return fin?s.finish():s}
export function bra(c,{strap=0,acc=A,s=new Scene(),fin=1}={}){
 s.part({d:strap?['M384 244 C420 330 470 380 520 420','M616 244 C580 330 530 380 480 420']:['M366 164 C370 320 420 420 500 470','M634 164 C630 320 580 420 500 470'],w:strap?20:50,cap:'butt',color:sh(c,.6),r:10,k:.5,...K});
 s.part({d:strap?'M372 236 C366 320 340 380 276 440 C270 520 276 590 290 660 Q500 700 710 660 C724 590 730 520 724 440 C660 380 634 320 628 236 L606 236 C596 350 560 420 500 424 C440 420 404 350 394 236Z':'M326 160 C332 280 316 370 262 440 C258 520 268 600 284 668 Q500 706 716 668 C732 600 742 520 738 440 C684 370 668 280 674 160 L600 160 C594 300 556 378 500 382 C444 378 406 300 400 160Z',color:c,r:85,k:.75,folds:.35,fa:30,soft:4,tex:'nylon',spec:.1,gloss:10,sr:8,grooves:[{d:'M330 470 C360 600 440 636 500 560 C560 636 640 600 670 470',w:3,z:4}],print:x=>mark(x,640,470,1,ink(c))});
 s.part({d:'M284 650 Q500 690 716 650 L722 728 Q500 766 278 728Z',color:sh(c,.95),r:28,k:.6,tex:'nylon',sr:6,spec:.08,print:x=>{x.fillStyle=acc;x.globalAlpha=1;word(x,'SPORTLINE  ·  SPORTLINE  ·  SPORTLINE',500,710,20,ink(c))}});
 return fin?s.finish():s}
export function suit(c,{acc=A,zip=1}={}){const a=hoodie(c,{zip,fin:0}),b=pants(c,{jog:1,stripe:acc,fin:0});const s=new Scene();s.x.save();s.x.shadowColor='rgba(17,17,17,.3)';s.x.shadowBlur=24;s.x.shadowOffsetY=12;s.x.translate(390,170);s.x.scale(.76,.76);s.x.drawImage(b.c,0,0);s.x.restore();s.x.save();s.x.shadowColor='rgba(17,17,17,.35)';s.x.shadowBlur=26;s.x.shadowOffsetY=12;s.x.translate(-60,40);s.x.scale(.8,.8);s.x.drawImage(a.c,0,0);s.x.restore();return s.finish()}
