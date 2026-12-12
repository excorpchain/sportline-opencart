import {Scene} from './engine.mjs';import {mark,word,ink,sh,A} from './wear.mjs';
// --- shoes: side view, toe to the right
export function shoe(c,{c2=null,sole='#F5F5F3',acc=A,type='run'}={}){const s=new Scene();c2=c2||sh(c,.8);
 const st=type=='street',tr=type=='trail',gym=type=='gym',sp=type=='sprint',lite=type=='lite';
 const fin=o=>{o.ground(500,tr?742:736,430,46,.5)};
 // inner collar
 s.part({d:'M168 392 C190 366 250 366 300 392 C340 412 372 420 392 400 L420 440 L250 500 L170 440Z',color:sh(c,.45),r:20,k:.4,tex:'knit'});
 // tongue
 s.part({d:'M318 420 C338 372 366 340 404 322 C420 318 432 332 428 350 C424 376 440 410 470 440 L380 500Z',color:c2,r:24,k:.6,tex:'mesh'});
 // outsole
 if(tr)s.part({d:'M110 690 L118 742 L150 742 L156 722 L178 722 L184 744 L222 744 L228 722 L252 722 L258 742 L296 742 L302 720 L330 720 L338 738 L376 738 L382 718 L420 718 L428 738 L470 738 L476 720 L510 720 L518 742 L560 742 L566 722 L594 722 L602 744 L644 744 L650 722 L680 722 L690 742 L734 738 L738 716 L768 712 L782 728 L826 708 L822 688 L880 650 L880 630 L110 640Z',color:'#26292D',r:14,k:.6,tex:'rubber'});
 else s.part({d:sp?'M150 660 C260 730 420 716 560 712 C700 712 840 690 900 640 L890 676 C820 730 700 738 560 736 C400 740 240 744 150 690Z':`M108 ${st?680:686} C110 716 124 734 160 736 L760 736 C836 734 886 708 906 668 L900 650 L108 660Z`,color:st?sole:gym?acc:'#26292D',r:12,k:.7,tex:'rubber'});
 // midsole
 const mid=sp?'M104 560 C84 620 92 690 150 706 C230 724 330 690 430 690 C560 692 720 716 820 690 C880 674 918 640 922 612 C860 620 780 600 700 596 C520 590 300 596 104 560Z':st?'M112 612 C106 650 108 690 116 712 L770 712 C840 710 896 688 904 640 C906 624 900 614 890 606 L112 606Z':gym?'M110 618 C104 660 108 692 122 708 L760 710 C836 706 890 684 902 650 C904 636 898 626 888 620 L112 612Z':'M112 576 C88 620 90 676 116 704 C190 722 300 704 400 706 C540 710 660 724 770 714 C848 706 900 676 914 636 C916 626 910 618 900 616 C800 630 720 606 620 606 C440 606 260 606 112 576Z';
 s.part({d:mid,color:sole,r:st?24:46,k:.55,spec:.06,soft:3,sr:6,grooves:st?[{d:'M112 690 L880 690',w:4,z:4}]:sp?[{d:'M130 640 C300 680 500 640 900 640',w:4,z:5}]:gym?[{d:['M200 640 L200 690','M240 640 L240 690','M280 640 L280 690','M320 640 L320 690'].join(' '),w:10,z:6,b:2}]:[{d:'M120 650 C250 680 330 640 430 652 C560 668 700 668 904 644',w:5,z:6,b:2}],print:x=>{if(!st&&!gym){x.fillStyle=acc;x.beginPath();x.moveTo(90,560);x.lineTo(230,600);x.quadraticCurveTo(200,650,96,640);x.fill()}if(sp){x.fillStyle='#26292D';x.beginPath();x.moveTo(300,650);x.quadraticCurveTo(560,640,760,676);x.lineTo(760,688);x.quadraticCurveTo(540,656,300,664);x.fill()}}});
 // upper
 const up=st?'M140 392 C128 470 118 550 118 618 L888 618 C890 566 850 540 780 522 C690 498 600 476 520 430 C490 410 470 396 452 380 C420 420 350 440 290 424 C240 410 200 380 172 372 C152 370 142 378 140 392Z':'M142 372 C150 440 120 520 108 590 C240 622 420 618 620 618 C720 620 820 640 902 626 C900 574 850 548 786 530 C690 504 590 470 512 412 C480 388 460 366 436 356 C420 396 360 436 296 424 C240 412 204 380 178 352 C162 338 142 348 142 372Z';
 s.part({d:up,color:c,r:110,k:.62,tex:st?'nylon':'mesh',nrm:1,folds:.16,soft:5,sr:10,spec:st?.1:.04,print:x=>{const k=ink(c);
   if(lite){x.fillStyle=c2;x.beginPath();x.moveTo(500,400);x.quadraticCurveTo(560,560,460,640);x.lineTo(380,640);x.quadraticCurveTo(480,540,450,380);x.fill()}
   if(type=='run'||tr){x.save();x.translate(0,0);[[0,acc],[52,k],[98,k]].forEach(([o,q],i)=>{x.fillStyle=q;x.globalAlpha=i==2?.55:1;x.beginPath();x.moveTo(330+o,625);x.lineTo(362+o-i*4,625);x.lineTo(452+o*.9-i*4,440+o*.3);x.lineTo(424+o*.9,424+o*.3);x.fill()});x.restore()}
   if(sp){x.strokeStyle=acc;x.lineWidth=20;x.beginPath();x.moveTo(120,560);x.bezierCurveTo(300,560,520,560,800,540);x.stroke();x.strokeStyle=k;x.lineWidth=7;x.beginPath();x.moveTo(120,590);x.bezierCurveTo(300,590,520,588,860,570);x.stroke()}
   if(st)mark(x,300,560,2.4,k)}});
 // toe cap + heel counter
 if(!lite&&!sp)s.part({d:st?'M690 618 C700 560 740 520 782 522 C850 540 890 566 888 618Z':tr?'M640 626 C700 600 740 560 786 530 C850 548 900 574 902 628 C820 640 720 622 640 626Z':'M730 622 C770 600 800 570 812 540 C860 556 898 584 902 626 C840 636 780 630 730 622Z',color:tr?'#2B2F34':c2,r:60,k:.45,tex:tr?'rubber':'nylon',sr:4,shadow:.2,spec:.06});
 s.part({d:st?'M138 400 C126 470 118 550 118 618 L250 618 C260 540 230 460 170 420Z':'M143 384 C148 440 120 520 108 590 C160 606 210 612 270 614 C280 540 240 470 180 440 C160 428 148 408 143 384Z',color:gym?acc:c2,r:50,k:.5,tex:'nylon',sr:5,shadow:.25,spec:.08,print:x=>{if(gym||st)return;mark(x,178,552,1.5,ink(c2))}});
 if(gym)s.part({d:'M470 618 C490 540 520 500 560 448 L640 492 C600 540 580 580 570 618Z',color:acc,r:20,k:.4,tex:'rubber',sr:5,print:x=>mark(x,540,570,1.4,ink(acc),'#fff')});
 // pull tab
 if(!st)s.part({d:'M150 372 C130 340 140 316 164 318 C180 320 184 340 178 360',w:13,color:acc,r:6,k:.7,sr:4});
 // eyestay
 s.part({d:st?'M352 440 C400 430 440 402 452 380 C500 420 560 452 640 480 L610 520 C520 500 440 470 352 440Z':'M338 432 C390 420 424 390 436 358 C480 400 560 452 650 486 L624 528 C520 506 420 470 338 432Z',color:c2,r:18,k:.45,tex:'nylon',sr:5,shadow:.25});
 // laces
 const la=ink(c)=='#FFFFFF'&&!sp?'#F1F1EF':'#F7F7F5';[[404,372,398,452],[442,396,446,478],[486,426,496,500],[534,450,546,516],[582,470,596,528]].forEach(([a,b,d,e],i)=>s.part({d:`M${a+12} ${b-6} C${a+26} ${b+20} ${d+18} ${e-28} ${d} ${e-12}`,w:15,color:i==0&&!st?acc:la,r:7,k:.9,sr:5,tex:'rib',nrm:.8}));
 s.part({d:'M430 372 C470 330 500 350 470 384 M430 372 C400 320 366 340 420 380',w:9,color:la,r:5,k:.9,sr:5});
 const o=new Scene();o.x.translate(0,-30);o.x.drawImage(s.c,0,0);o.x.setTransform(1,0,0,1,0,0);return (()=>{const z=new Scene();z.bg();z.ground(500,708,440,44,.55);z.x.drawImage(o.c,0,0);return z.c})()}
const stand=(s,cy,rx,ry=30,a=.5)=>{const z=new Scene();z.bg();z.ground(500,cy,rx,ry,a);z.x.drawImage(s.c,0,0);return z.c};
export function backpack(c,{acc=A}={}){const s=new Scene();
 s.part({d:['M300 240 C210 330 190 560 250 780','M700 240 C790 330 810 560 750 780'],w:44,color:sh(c,.7),r:20,k:.4,tex:'nylon'});
 s.part({d:'M430 130 C430 60 570 60 570 130',w:24,color:sh(c,.7),r:11,k:.7,tex:'rib'});
 s.part({d:'M500 110 C350 110 270 190 258 330 C240 520 238 700 256 810 Q264 872 330 878 Q500 892 670 878 Q736 872 744 810 C762 700 760 520 742 330 C730 190 650 110 500 110Z',color:c,r:120,k:.6,tex:'nylon',folds:.8,soft:4,spec:.06,grooves:[{d:'M276 420 C276 250 360 176 500 176 C640 176 724 250 724 420',w:7,z:8,b:2}]});
 s.part({d:'M286 400 C286 250 366 186 500 186 C634 186 714 250 714 400',w:7,color:'#15171A',r:4,k:.8,sr:3,tex:'ribh',spec:.3});
 s.part({d:'M300 560 Q500 530 700 560 C716 660 716 740 704 820 Q694 852 660 854 Q500 866 340 854 Q306 852 296 820 C284 740 284 660 300 560Z',color:sh(c,1.12),r:60,k:.7,tex:'nylon',folds:.6,soft:3,sr:12,spec:.06,print:x=>{word(x,'SPORTLINE',500,740,46,ink(c));}});
 s.part({d:'M318 590 Q500 562 682 590',w:8,color:acc,r:4,k:.8,sr:3,tex:'ribh',spec:.2});
 s.part({d:'M672 588 L690 588 L694 650 L674 650Z',color:acc,r:7,k:.8,sr:5});s.part({d:'M706 396 L722 396 L726 456 L706 456Z',color:acc,r:7,k:.8,sr:5});
 s.part({d:'M440 330 L560 330 L560 400 L440 400Z',color:'#1B1D20',r:8,k:.5,sr:4,print:x=>mark(x,500,374,1.9,'#fff')});return stand(s,880,330,36)}
export function duffel(c,{acc=A}={}){const s=new Scene();
 s.part({d:'M330 420 C330 200 670 200 670 420',w:26,color:sh(c,.6),r:12,k:.6,tex:'rib'});
 s.part({d:'M190 370 Q500 330 810 370 C880 400 920 470 920 570 C920 690 890 740 830 750 Q500 772 170 750 C110 740 80 690 80 570 C80 470 120 400 190 370Z',color:c,r:130,k:.7,tex:'nylon',folds:1,fa:20,soft:4,spec:.06,print:x=>word(x,'SPORTLINE',500,570,56,ink(c),'Blk')});
 s.part({d:'M200 396 Q500 360 800 396',w:8,color:'#15171A',r:4,k:.8,sr:3,tex:'ribh',spec:.3});s.part({d:'M212 388 L270 384 L270 402 L212 406Z',color:acc,r:7,k:.8,sr:5});
 ['M300 392 C292 520 292 640 300 758','M700 392 C708 520 708 640 700 758'].forEach(d=>s.part({d,w:34,cap:'butt',color:acc,r:10,k:.4,tex:'rib',sr:6}));
 s.part({d:'M300 470 C300 260 700 260 700 470',w:26,color:sh(c,.75),r:12,k:.7,tex:'rib',sr:10});s.part({d:'M430 296 Q500 286 570 296 L570 332 Q500 322 430 332Z',color:'#1B1D20',r:14,k:.7,sr:6,tex:'nylon'});return stand(s,754,440,36)}
export function socks(c,{acc=A}={}){const s=new Scene();[[190,40,sh(c,.94)],[95,20,sh(c,.97)],[0,0,c]].forEach(([dx,dy,k],i)=>{const t=d=>d.replace(/(-?[\d.]+) (-?[\d.]+)/g,(m,a,b)=>`${+a+dx} ${+b-dy+30}`);
 s.part({d:t('M330 130 L490 130 C492 280 486 400 480 500 C480 560 500 600 450 660 C400 720 330 790 270 820 C200 850 130 810 150 740 C170 690 260 640 300 560 C336 480 332 300 330 130Z'),color:k,r:60,k:.6,tex:'knit',folds:.6,fa:20,seed:i,soft:3,sr:12,print:x=>{x.save();x.translate(dx,30-dy);x.fillStyle=acc;x.fillRect(300,210,220,16);x.fillStyle=ink(c);x.fillRect(300,236,220,8);x.restore();mark(x,412+dx,350-dy,1.9,ink(c))}});
 s.part({d:t('M326 120 L494 120 L492 206 L330 206Z'),color:k,r:20,k:.5,tex:'rib',sr:4});
 s.part({d:t('M150 740 C160 710 190 690 220 664 C270 690 300 740 290 808 C200 852 130 810 150 740Z'),color:sh(c,.8)==c?'#555':ink(c)=='#FFFFFF'?sh(c,1.6):sh(c,.72),r:50,k:.5,tex:'knit',sr:3,shadow:.15})});return s.finish()}
export function gloves(c,{acc=A}={}){const s=new Scene();const g=(tx,f)=>{const t=d=>d.replace(/(-?[\d.]+) (-?[\d.]+)/g,(m,a,b)=>`${tx+f*a} ${b}`);
 ['M-110 330 C-116 270 -108 230 -88 226 C-66 226 -60 270 -58 330Z','M-58 310 C-60 240 -50 196 -28 194 C-4 194 0 240 0 310Z','M0 310 C0 240 6 200 30 200 C52 202 56 250 56 316Z','M56 330 C58 276 66 244 86 246 C106 250 110 290 106 346Z'].forEach((d,i)=>s.part({d:t(d),color:i%2?c:sh(c,.9),r:26,k:.8,tex:'knit',sr:5}));
 s.part({d:t('M-116 480 C-160 440 -190 400 -206 372 C-210 350 -180 336 -160 352 C-130 380 -110 400 -96 410Z'),color:sh(c,.9),r:26,k:.8,tex:'knit',sr:6});
 s.part({d:t('M-112 310 Q0 280 108 320 C122 420 116 520 96 610 L-92 610 C-120 520 -126 420 -112 310Z'),color:c,r:80,k:.6,tex:'mesh',folds:.4,soft:3,sr:8,print:x=>mark(x,tx,470,2.6,ink(c))});
 s.part({d:t('M-98 590 L100 590 C108 660 108 720 100 780 L-98 780 C-106 720 -106 660 -98 590Z'),color:sh(c,.85),r:34,k:.6,tex:'rib',sr:8});
 s.part({d:t('M-106 640 L70 640 Q90 678 70 716 L-106 716Z'),color:acc,r:14,k:.5,tex:'nylon',sr:6,print:x=>word(x,'SPORTLINE',tx+(f>0?-18:18),679,24,'#fff')})};
 g(310,1);g(690,-1);return s.finish()}
export function cap(c,{acc=A}={}){const s=new Scene();
 s.part({d:'M470 600 C560 540 700 530 790 560 C880 590 950 650 944 684 C936 708 880 690 800 672 C690 650 580 660 480 668 C440 664 446 616 470 600Z',color:sh(c,.9),r:60,k:.5,tex:'nylon',soft:3,sr:12,grooves:[{d:'M490 640 C620 620 780 622 900 672',w:3,z:3},{d:'M500 622 C620 596 780 600 912 660',w:3,z:3}]});
 s.part({d:'M150 606 C140 420 260 290 450 280 C640 280 760 390 784 566 C700 560 560 580 480 640 C380 650 240 640 150 606Z',color:c,r:170,k:.75,tex:'nylon',folds:.25,soft:4,sr:10,grooves:[{d:'M450 280 C380 380 350 500 352 640',w:4,z:5},{d:'M450 280 C580 330 660 430 690 566',w:4,z:5}],print:x=>mark(x,530,480,4,ink(c))});
 s.part({d:'M430 276 Q450 262 472 276 Q472 292 450 292 Q430 292 430 276Z',color:acc,r:10,k:.8,sr:3});
 s.part({d:'M152 604 C240 636 380 646 480 636 C560 576 690 556 784 564',w:9,cap:'butt',color:acc,r:5,k:.6,sr:3});return s.finish()}
export function bottle(c,{steel=0,acc=A}={}){const s=new Scene(),gl={spec:steel?.35:.5,gloss:steel?9:26};
 if(steel){s.part({d:'M404 270 L596 270 C640 300 652 340 652 390 L652 850 Q652 892 610 896 Q500 904 390 896 Q348 892 348 850 L348 390 C348 340 360 300 404 270Z',color:c,r:150,k:.9,...gl,tex:'rubber',nrm:1,print:x=>{word(x,'SPORTLINE',0,0,1,'#fff');x.save();x.translate(500,650);x.rotate(-Math.PI/2);word(x,'SPORTLINE',0,0,60,ink(c),'Blk');x.restore();mark(x,500,360,1.6,ink(c))}});
  s.part({d:'M404 236 L596 236 L596 280 L404 280Z',color:'#C9CDD1',r:90,k:.6,spec:.5,gloss:8,sr:5});s.part({d:'M392 130 Q500 112 608 130 L612 240 Q500 252 388 240Z',color:'#1E2023',r:90,k:.7,spec:.2,tex:'rib',sr:5});s.part({d:'M430 126 C430 60 570 60 570 126',w:22,color:'#1E2023',r:10,k:.8,spec:.2});return stand(s,898,230,30)}
 s.part({d:'M390 300 L610 300 C660 340 676 380 672 440 C664 500 640 530 640 580 C640 630 676 660 676 720 L668 850 Q664 892 616 896 Q500 904 384 896 Q336 892 332 850 L324 720 C324 660 360 630 360 580 C360 530 336 500 328 440 C324 380 340 340 390 300Z',color:c,r:150,k:.85,...gl,alpha:.9,grooves:[{d:'M336 760 Q500 786 664 760 M336 800 Q500 826 664 800',w:8,z:6,b:2}],print:x=>{const g=x.createLinearGradient(0,300,0,900);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(.25,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,1000,1000);word(x,'SPORTLINE',500,690,50,ink(c));mark(x,500,440,2.6,ink(c));x.fillStyle=ink(c);x.globalAlpha=.6;for(let i=0;i<6;i++)x.fillRect(620,360+i*0,0,0)}});
 s.part({d:'M372 214 Q500 200 628 214 L634 306 Q500 320 366 306Z',color:'#1E2023',r:90,k:.7,spec:.2,tex:'rib',sr:6});s.part({d:'M420 150 Q500 136 580 150 L592 218 Q500 228 408 218Z',color:'#1E2023',r:70,k:.7,spec:.2,sr:4});s.part({d:'M456 92 Q500 82 544 92 L550 154 Q500 162 450 154Z',color:acc,r:36,k:.8,spec:.3,sr:4});return stand(s,898,230,30)}
export function mat(c,{acc=A}={}){const s=new Scene();
 s.part({d:'M230 330 L820 330 L820 670 L230 670 C160 660 120 590 120 500 C120 410 160 340 230 330Z',color:c,r:168,k:.95,tex:'rubber',spec:.03,soft:3,print:x=>word(x,'SPORTLINE',424,560,42,ink(c))});
 s.part({d:'M800 330 A92 170 0 1 1 799 330Z',color:sh(c,.82),r:20,k:.4,tex:'rubber',spec:.02,sr:6,shadow:.2});
 s.part({d:'M800 356 C852 356 868 440 866 500 C862 590 840 642 800 642 C752 642 734 570 736 500 C738 420 762 384 796 386 C832 388 842 450 840 500 C838 566 822 606 798 606 C770 606 760 552 762 500 C764 446 778 420 798 422 C816 426 820 466 818 500 C816 536 810 562 796 562',w:6,color:sh(c,.42),r:3,k:.3,shadow:0});
 ['M262 326 C206 380 206 620 262 674','M640 328 C584 380 584 620 640 672'].forEach(d=>s.part({d,w:28,cap:'butt',color:acc,r:10,k:.5,tex:'rib',sr:6}));s.part({d:'M222 440 C300 300 520 300 598 440',w:22,color:acc,r:10,k:.6,tex:'rib',sr:12});return stand(s,672,400,36)}
export function bands(cs){const s=new Scene();cs.forEach((c,i)=>{const y=190+i*128,w=44+i*13;s.part({d:`M${230} ${y} C${150} ${y} ${150} ${y+90} ${230} ${y+90} L${770} ${y+90} C${850} ${y+90} ${850} ${y} ${770} ${y}Z`,w:w*.62,color:c,r:16,k:.4,tex:'rubber',spec:.12,gloss:8,sr:12,folds:.2,print:x=>{word(x,'SPORTLINE',440,y+90,w*.36,ink(c));word(x,['X-LIGHT','LIGHT','MEDIUM','HEAVY','X-HEAVY'][i],680,y+90,w*.3,ink(c))}})});return s.finish()}
export function rope(c,{acc=A}={}){const s=new Scene();s.part({d:'M330 560 C120 420 180 180 400 200 C640 220 820 260 800 440 C780 600 420 560 400 400 C390 260 620 160 740 300 C880 480 700 640 640 560',w:13,color:c=='#1E2023'?'#2A2D31':c,r:7,k:1,spec:.4,gloss:20,sr:10});
 [[330,560,-28],[640,560,24]].forEach(([X,Y,a])=>{const r=a*Math.PI/180,p=(x,y)=>`${(X+x*Math.cos(r)-y*Math.sin(r)).toFixed(1)} ${(Y+x*Math.sin(r)+y*Math.cos(r)).toFixed(1)}`;
 s.part({d:`M${p(-14,-30)} L${p(14,-30)} L${p(18,20)} L${p(-18,20)}Z`,color:'#BFC4C9',r:14,k:.8,spec:.6,gloss:8,sr:5});
 s.part({d:`M${p(-26,12)} L${p(26,12)} C${p(40,90)} ${p(24,180)} ${p(34,300)} Q${p(0,322)} ${p(-34,300)} C${p(-24,180)} ${p(-40,90)} ${p(-26,12)}Z`,color:'#1E2023',r:34,k:.95,spec:.14,tex:'rubber',sr:14,print:x=>{x.strokeStyle=acc;x.lineWidth=12;[60,100,140,250].forEach(y=>{x.beginPath();const [a1,b1]=p(-60,y).split(' '),[a2,b2]=p(60,y).split(' ');x.moveTo(a1,b1);x.lineTo(a2,b2);x.stroke()})}})});return s.finish()}
export function dumbbells(c,{kg='5',acc=A}={}){const s=new Scene();const db=(X,Y,k)=>{const q=(x,y)=>`${X+x*k} ${Y+y*k}`,hx=(x)=>`M${q(x-74,-70)} L${q(x-44,-122)} L${q(x+44,-122)} L${q(x+74,-70)} L${q(x+74,70)} L${q(x+44,122)} L${q(x-44,122)} L${q(x-74,70)}Z`;
 s.part({d:`M${q(-170,-26)} C${q(-60,-42)} ${q(60,-42)} ${q(170,-26)} L${q(170,26)} C${q(60,42)} ${q(-60,42)} ${q(-170,26)}Z`,color:'#C3C8CD',r:34*k,k:.95,spec:.6,gloss:9,tex:'ribh'});
 [-232,232].forEach(x=>{s.part({d:hx(x),color:c,r:34*k,k:.6,tex:'rubber',spec:.12,gloss:8,sr:12,grooves:[{d:`M${q(x-74,-70)} L${q(x+74,-70)} M${q(x-74,70)} L${q(x+74,70)}`,w:5,z:5,b:2}],print:g=>{word(g,kg+' КГ',X+x*k,Y,46*k,ink(c),'Blk')}})});
 [-146,146].forEach(x=>s.part({d:`M${q(x-12,-50)} L${q(x+12,-50)} L${q(x+12,50)} L${q(x-12,50)}Z`,color:acc,r:20*k,k:.6,sr:5,spec:.2}))};
 const o=new Scene();db(450,400,1);db(550,690,1.12);o.bg();o.ground(540,826,400,34,.5);o.ground(450,522,360,30,.3);o.x.drawImage(s.c,0,0);return o.c}
export function kettle(c,{kg='12',acc=A}={}){const s=new Scene();
 s.part({d:'M372 470 C330 350 318 250 372 200 C420 158 580 158 628 200 C682 250 670 350 628 470',w:62,color:'#2A2D31',r:30,k:.95,spec:.2,gloss:10,tex:'rubber'});
 s.part({d:'M500 380 C660 380 756 500 756 630 C756 740 700 820 640 846 Q500 862 360 846 C300 820 244 740 244 630 C244 500 340 380 500 380Z',color:c,r:250,k:.75,spec:.16,gloss:10,tex:'rubber',print:x=>{x.fillStyle=acc;x.beginPath();x.arc(500,630,112,0,7);x.fill();word(x,kg,500,618,104,'#fff','Blk');word(x,'КГ',500,694,34,'#fff','Blk')}});return stand(s,850,300,34,.6)}
export function roller(c,{acc=A}={}){const s=new Scene();
 s.part({d:'M270 300 L760 300 C690 320 650 400 650 520 C650 640 690 720 760 740 L270 740 C180 720 130 640 130 520 C130 400 180 320 270 300Z',color:c,r:215,k:.8,tex:'rubber',spec:.04,grooves:[{d:[...Array(9)].map((_,i)=>`M${210+i*56} 296 C${150+i*56} 380 ${150+i*56} 660 ${210+i*56} 744`).join(' '),w:13,z:16,b:3},{d:'M120 400 L680 400 M120 520 L670 520 M120 640 L680 640',w:12,z:14,b:3}]});
 s.part({d:'M760 296 A112 224 0 1 1 759 296Z',color:c,r:30,k:.6,tex:'rubber',sr:6});s.part({d:'M760 372 A72 148 0 1 1 759 372Z',color:acc,r:14,k:.5,sr:4});s.part({d:'M760 396 A58 124 0 1 1 759 396Z',color:'#1A1C1F',r:40,k:-.3,sr:3});return stand(s,742,420,36)}
export function ball(c){const s=new Scene();s.part({d:'M500 130 A360 360 0 1 1 499.9 130Z',color:c,r:360,k:.92,spec:.22,gloss:18,tex:'none',grooves:[{d:[...Array(7)].map((_,i)=>{const y=250+i*80,h=Math.sqrt(360**2-(y-490)**2);return`M${500-h} ${y} Q500 ${y+46+i*4} ${500+h} ${y}`}).join(' '),w:8,z:7,b:3}],print:x=>{word(x,'SPORTLINE',500,520,92,ink(c),'Blk');word(x,'65 СМ',500,602,38,ink(c),'Blk')}});return stand(s,848,280,32,.6)}
