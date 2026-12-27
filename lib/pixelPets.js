// Pixel pet engine, bundled from pixel-pets/sumber (engine.js data + engine-hewan.js renderer).
// 24 animals x 13 colors x 20 outfits x 20 accessories, rasterised to a 36x44 pixel grid. Types: pixelPets.d.ts
const PP=(()=>{
const COLORS=[['Terakota','#D97757'],['Jingga','#F2994A'],['Kuning','#F2C94C'],['Lemon','#C6D94E'],['Hijau','#5DBB63'],['Mint','#62D2B0'],['Biru langit','#5AB4F0'],['Biru','#5B7FE8'],['Ungu','#9B7BEA'],['Pink','#F08FB8'],['Krem','#EAD9B8'],['Abu','#A3ABBA']];
const m_=dx=>dx<0?-dx-1:dx;
const wt='#F7F4EC';
// f(dx,dy,m,c): dx kolom dari tengah, dy baris dari leher, m jarak dari tengah, c={hw,n}
const CLOTHES=[
 {n:'Kaos polos',s:'#4C8DF0',f:(x,y,m)=>y==0&&m<2?0:'#4C8DF0'},
 {n:'Kaos garis',s:wt,f:(x,y,m)=>y==0&&m<2?0:y%2?'#E2504C':wt},
 {n:'Flanel',s:'#C8413F',f:(x,y,m)=>{const a=(x+20)%4==0,b=y%3==1;return a&&b?'#5B1F2A':a||b?'#8C2D35':'#D9534E'}},
 {n:'Hoodie',s:'#6C7A92',f:(x,y,m)=>y<3&&m==1&&y>0?wt:y>=3&&y<5&&m<4?'#55627A':'#6C7A92',up:(m,c)=>m>=c.hw-4?'#55627A':0},
 {n:'Jas dan dasi',s:'#3F4A6B',f:(x,y,m)=>m==0&&y<5?(y==0?'#A32F35':'#E2504C'):m<=2-Math.floor(y/2)?wt:m==3-Math.floor(y/2)?'#56648C':'#3F4A6B'},
 {n:'Jas hujan',s:'#FFC933',f:(x,y,m,c)=>m==0?'#DB9F1C':m==2&&y%2==1?'#7A5A16':y==c.n-1?'#DB9F1C':'#FFC933',up:()=>'#DB9F1C'},
 {n:'Sweter salju',s:'#C93B44',f:(x,y,m)=>y==0||y==5?wt:y==2?((x+20)%2?wt:'#C93B44'):y==3?((x+20)%4==1?wt:'#C93B44'):'#C93B44'},
 {n:'Batik',s:'#7A4322',f:(x,y,m)=>{if(m==0)return'#4D2812';const k=(x+20+(y>>1)*2)%4,q=y%2;return q==0&&k==1?'#F0CE8A':q==0&&k==2?'#D99A45':q==1&&k==3?'#4D2812':'#7A4322'}},
 {n:'Baju koki',s:wt,f:(x,y,m)=>y==0?(m<3?'#E2504C':wt):m==2&&y%2==0?'#4B4F5E':m==0?'#D8D5CC':wt},
 {n:'Overall',s:null,f:(x,y,m)=>y<2?(m==3||m==4?'#3E6FB5':0):y<3&&m>4?0:y==2&&(m==3||m==4)?'#FFD35C':y==4&&m<2?'#315A94':'#3E6FB5'},
 {n:'Jersey bola',s:wt,f:(x,y,m,c)=>y==0&&m<2?0:y>=1&&y<=4&&((x==0)||(y==2&&x==-1))?wt:m>=c.hw-1?wt:'#2FA866'},
 {n:'Rompi proyek',s:null,f:(x,y,m)=>m<1?0:y==2||y==4?'#F4F7A1':m==4||m==5?(y<2?'#F4F7A1':'#FF8A2A'):'#FF8A2A'},
 {n:'Piyama',s:'#A9C8F5',f:(x,y,m)=>x==0&&y%2==1?wt:(x+20+y*2)%5==0&&y%2==0?'#FFE27A':'#A9C8F5',up:(m)=>m==1||m==2?wt:0},
 {n:'Kimono',s:'#D94F70',f:(x,y,m)=>y==3||y==4?(m<2?'#FFE27A':'#5B3A7E'):y<3&&x==1-y?wt:y<3&&x==-2+y?wt:(x+20+y)%6==0?'#F7B3C4':'#D94F70'},
 {n:'Astronot',s:'#E9EDF2',f:(x,y,m)=>y==0?'#8E9BB0':y>=2&&y<4&&m<3?(y==2?(['#E2504C','#E2504C','#FFD35C','#FFD35C','#4C8DF0','#4C8DF0'][x+3]):'#5A6478'):m==5?'#C5CCD8':'#E9EDF2',up:()=>'#C5CCD8'},
 {n:'Jaket kulit',s:'#4A4656',f:(x,y,m)=>y<3&&m<2-(y>>1)?wt:x==0?'#C9CDD8':y<3&&m<4?'#6B667A':y==4&&m==4?'#C9CDD8':'#4A4656'},
 {n:'Varsity',s:'#F0E2C0',f:(x,y,m,c)=>y==c.n-1||y==0?(x%2?'#F0E2C0':'#2F4A8C'):m==0?'#F0E2C0':x>=3&&x<=4&&y>=2&&y<=3?'#FFC933':'#2F4A8C'},
 {n:'Superhero',s:'#3565D6',cape:'#D9363E',f:(x,y,m)=>y==4?'#FFD35C':y>4?'#D9363E':(y==1&&m<3)||(y==2&&m<2)||(y==3&&m<1)?'#FFD35C':'#3565D6'},
 {n:'Gaun tutu',s:null,flare:['#F7A8CB','#FBD0E2'],f:(x,y,m,c)=>y==0?(m>=2&&m<=3?'#E5679F':0):y==3?'#FFFFFF':y>3?((x+20+y)%2?'#F7A8CB':'#FBD0E2'):'#E5679F'},
 {n:'Jubah bintang',s:'#5B47A8',flare:['#4A3990','#4A3990'],f:(x,y,m,c)=>y==0?'#FFD35C':(x+20+y*3)%7==0?'#FFE27A':m==0?'#4A3990':'#5B47A8'},
];
const K={r:'#E2504C',R:'#AE3338',w:'#F7F4EC',W:'#D5D2C8',b:'#4C8DF0',B:'#3568BE',k:'#4A4656',K:'#6B667A',y:'#FFD35C',Y:'#DB9F1C',p:'#7B5FD0',P:'#5B47A8',o:'#FFB52E',O:'#D98A1A',g:'#5DBB63',G:'#3E8F4B',i:'#F7A8CB',I:'#E5679F',n:'#8A5A3B'};
const ACC=[
 {n:'Topi baseball',slot:'kepala',cover:1,a:['....rrrrrr......','...rrrrrrrr.....','..rrrrwwrrrr....','..rrrrrrrrrrRRRR']},
 {n:'Kupluk',slot:'kepala',cover:1,a:['......ww......','......ww......','....bbbbbb....','...bbBbbBbbb..'.slice(0,14),'..bbbBbbBbbb..','..wwwwwwwwww..','..WwWwWwWwWw..']},
 {n:'Topi sulap',slot:'kepala',cover:1,a:['...KKkkkkkk...','...Kkkkkkkk...','...Kkkkkkkk...','...Kkkkkkkk...','...rrrrrrrr...','.KKkkkkkkkkkk.']},
 {n:'Mahkota',slot:'kepala',cover:1,a:['y....yy....y','yy..yyyy..yy','yyyyyyyyyyyy','yyryybbyyryy','YYYYYYYYYYYY']},
 {n:'Peci',slot:'kepala',cover:1,a:['..KKKKKKKK..','.Kkkkkkkkkk.','.kkkkkkkkkk.','.kkkkkkkkkk.','.kkkkkkkkkk.']},
 {n:'Topi koki',slot:'kepala',cover:1,a:['...www.www....','.wwwwwwwwwwww.','.wwwWwwwwWwww.','..wwWwwwwWww..','...wwwwwwww...','...WWWWWWWW...']},
 {n:'Topi penyihir',slot:'kepala',cover:1,a:['........pp....','.......ppp....','......ppp.....','.....pppp.....','.....pypppp...'.slice(0,14),'....pppppy....','....yyyyyy....','.PPPPPPPPPPPP.']},
 {n:'Helm proyek',slot:'kepala',cover:1,a:['.....oyyo.....','...oooyyooo...','..ooooyyoooo..','..ooooyyoooo..','.OOOOOOOOOOOO.']},
 {n:'Topi ulang tahun',slot:'kepala',cover:1,a:['....yy....','....yy....','....ii....','...iibb...','...bbii...','..iibbii..','..bbiibb..','.iibbiibb.']},
 {n:'Headphone',slot:'kepala',f:'phone'},
 {n:'Pita',slot:'kepala',ox:5,a:['II..II','IiIIiI','IiIIiI','II..II']},
 {n:'Bunga',slot:'kepala',ox:5,a:['.ww.','wyyw','wyyw','.ww.']},
 {n:'Kacamata',slot:'wajah',f:'glass'},
 {n:'Kacamata hitam',slot:'wajah',f:'shade'},
 {n:'Masker',slot:'wajah',f:'mask'},
 {n:'Syal',slot:'leher',f:'scarf'},
 {n:'Dasi kupu-kupu',slot:'leher',f:'bow'},
 {n:'Kopi',slot:'tangan',f:'coffee'},
 {n:'Balon',slot:'tangan',f:'balloon'},
 {n:'Ransel',slot:'punggung',f:'pack'},
];
return{COLORS,CLOTHES,ACC,K};
})();
// 24 hewan pixel. Tiap makhluk = bentuk dasar yang diraster + bayangan + garis tepi otomatis. Hadap kanan.
const PX=(()=>{
const A=PP;
const W=36,PAD=6,H=44,G=35,K=A.K;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>{a=hex(a);b=hex(b);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const dk=(c,t=.24)=>mix(c,'#2a1245',t),lt=(c,t=.32)=>mix(c,'#fff6dc',t),INK='#2a2036',WH='#fbf7ee';
const inPoly=(x,y,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j];if((b>y)!=(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
// Baju tampak samping. f(x,y,c): x dari kelim pinggul ke dada, y dari punggung, c={w,n}. kerah/lengan/dada mengikuti tubuh.
const W_='#F7F4EC',pt=(rows,x,y,ox,oy)=>rows[y-oy]&&rows[y-oy][x-ox]=='#';
const SIDE=[
 {f:(x)=>x==0?'#356FC4':'#4C8DF0',sl:'#4C8DF0',kr:'#356FC4'},
 {f:(x)=>x%4<2?'#E2504C':W_,sl:'#E2504C',kr:'#E2504C'},
 {f:(x,y)=>{const a=x%4==1,b=y%4==2;return a&&b?'#5B1F2A':a||b?'#8C2D35':'#D9534E'},sl:'#D9534E',kr:'#8C2D35'},
 {f:(x,y,c)=>x==0?'#55627A':y>=c.n-5&&y<c.n-2&&x>3&&x<9?'#55627A':'#76859E',sl:'#76859E',kr:'#55627A',kw:3,dada:['w.w','w.w','w..']},
 {f:(x,y,c)=>x==0?'#2F3856':y==c.n-5&&x>3&&x<7?'#7C8BB8':'#3F4A6B',sl:'#3F4A6B',kr:W_,dada:['RR.','rr.','rr.','rr.','.r.']},
 {f:(x)=>x==0?'#DB9F1C':'#FFC933',sl:'#FFC933',kr:'#DB9F1C',kw:3,dada:['.k','..','.k','..','.k']},
 {f:(x,y)=>x<2?W_:x==4||x==10?(y%2?W_:'#C93B44'):x==7?(y%3==0?W_:'#C93B44'):'#C93B44',sl:'#C93B44',kr:W_},
 {f:(x,y)=>x==0?'#4D2812':(x+y)%4==0&&y%2==0?'#F0CE8A':(x-y+40)%4==1&&y%2==1?'#D99A45':'#7A4322',sl:'#7A4322',kr:'#4D2812'},
 {f:(x)=>x==0?'#D5D2C8':W_,sl:W_,kr:'#E2504C',dada:['k.k','...','k.k','...','k.k']},
 {full:1,f:(x,y,c)=>y>=c.n*.42?(y<c.n*.42+1?'#5C8DD4':y>=c.n-5&&y<c.n-2&&x>4&&x<8?'#315A94':'#3E6FB5'):x>=c.w-9&&x<=c.w-8?'#3E6FB5':0,hl:'#3E6FB5'},
 {f:(x,y)=>x==0?W_:pt(['###','..#','.#.','.#.'],x,y,4,4)?W_:'#2FA866',sl:'#2FA866',kr:W_},
 {f:(x,y,c)=>x==0?'#E06A12':x==3||x==4||y==c.n-4?'#F4F7A1':'#FF8A2A',kr:'#F4F7A1'},
 {f:(x,y)=>x==0?W_:(x*2+y*3)%11==0?'#FFE27A':(x*2+y*3)%11==5&&y%2?W_:'#A9C8F5',sl:'#A9C8F5',hl:'#A9C8F5',kr:W_,full:1,dada:['.w','..','.w','..','.w']},
 {f:(x,y)=>x==4||x==5||x==6?(x==5&&y>4&&y<8?'#FFE27A':'#5B3A7E'):(x+y*2)%7==0?'#F7B3C4':'#D94F70',sl:'#D94F70',kr:W_},
 {full:1,f:(x,y,c)=>x==0?'#8E9BB0':y>=4&&y<=6&&x>=4&&x<=8?(y==5&&x>4&&x<8?['#E2504C','#FFD35C','#4C8DF0'][x-5]:'#5A6478'):x==11?'#C5CCD8':'#E9EDF2',sl:'#E9EDF2',hl:'#E9EDF2',kr:'#8E9BB0',kw:3},
 {f:(x,y,c)=>x==0?'#6B667A':y==c.n-5&&x>3&&x<7?'#C9CDD8':'#4A4656',sl:'#4A4656',kr:'#6B667A',kw:3,dada:['s.','s.','s.','s.','s.']},
 {f:(x,y)=>x==0?'#F0E2C0':x==1?'#D9A32E':pt(['.#.','#.#','###','#.#'],x,y,5,4)?'#FFC933':'#2F4A8C',sl:'#F0E2C0',kr:'#F0E2C0'},
 {full:1,f:(x,y,c)=>x==4||x==3?'#FFD35C':x<3?'#D9363E':'#3565D6',sl:'#3565D6',hl:'#D9363E',kr:'#FFD35C',cape:1},
 {f:(x)=>x<2?'#FBD0E2':'#E5679F',kr:'#FBD0E2',tutu:1},
 {full:1,f:(x,y)=>(x+y*3)%8==0?'#FFE27A':'#5B47A8',sl:'#5B47A8',hl:'#5B47A8',kr:'#FFD35C',drape:1},
];
const CH={r:'#E2504C',R:'#A32F35',w:W_,k:'#5A4A3A',s:'#C9CDD8'};
class B{
 constructor(o){Object.assign(this,o);this.L=new Map;this.oy=0;this.eye=[];this.head=new Set;this.a={}}
 set(x,y,c,l,tg){x=Math.round(x);y=Math.round(y);if(x>=0&&x<W&&y>=0&&y<H)this.L.set(y*W+x,[c,l||'badan',tg])}
 mask(m,c,o={}){const s=new Set(m.map(([x,y])=>(y+this.oy)*W+x));let x0=99,x1=0,y0=99,y1=0;for(const[x,y]of m){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  if(o.ring)for(const p of s)for(const d of[1,-1,W,-W])if(!s.has(p+d)&&this.L.has(p+d)){const q=this.L.get(p+d);this.L.set(p+d,[dk(q[0],.45),q[1],q[2]])}
  const T=o.torso!==undefined,ty=T?Math.max(y0,o.torso||0):0,cx=o.tc??Math.floor((x0+x1+1)/2);
  if(T){this.a.t={x0,x1,ty,y1,cx,xe:o.xe??99}}const full=this.SC&&this.SC.full,xs=x0+(o.xs??(full?0:3)),xe=o.xe??99;
  for(const[x,y]of m){const p=(y+this.oy)*W+x;let k=c,l='badan';
   if(T&&this.C&&y>=ty){const dx=x-cx,v=this.front?this.C.f(dx,y-ty,dx<0?-dx-1:dx,{hw:(x1-x0+1)/2,n:y1-ty+1}):x>=xs&&x<=xe?this.SC.f(x-xs,y-ty,{w:Math.min(x1,xe)-xs,n:y1-ty+1}):0;if(v){k=v;l='baju'}}
   if(o.sl&&y<y0+o.sl[1]){k=o.sl[0];l='baju'}
   if(!o.flat){if(!s.has(p+W)||!s.has(p+1)&&y>y0+1)k=dk(k);else if(l=='badan'&&(!s.has(p-W)||!s.has(p-1)&&y<(y0+y1)/2))k=lt(k)}
   this.set(x,y+this.oy,k,l,T||o.neck?1:0);if(o.head)this.head.add(p)}
  if(o.head){this.a.hl=x0;this.a.hr=x1;this.a.ht=y0}}
 e(cx,cy,rx,ry,c,o){const m=[];for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)if(((x-cx)/(rx+.25))**2+((y-cy)/(ry+.25))**2<=1)m.push([x,y]);this.mask(m,c,o)}
 p(pts,c,o){const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),m=[];for(let y=Math.floor(Math.min(...ys));y<=Math.max(...ys);y++)for(let x=Math.floor(Math.min(...xs));x<=Math.max(...xs);x++)if(inPoly(x+.01,y+.01,pts)||inPoly(x+.5,y+.5,pts))m.push([x,y]);this.mask(m,c,o)}
 r(x,y,w,h,c,o){const m=[];for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(!(o&&o.round&&(i==0||i==w-1)&&(j==0||j==h-1)))m.push([x+i,y+j]);this.mask(m,c,o)}
 l(pts,c,w=2){const s={};for(let i=1;i<pts.length;i++){const[a,b]=pts[i-1],[d,e]=pts[i],n=Math.max(Math.abs(d-a),Math.abs(e-b))*2||1;for(let k=0;k<=n;k++)for(let u=0;u<w;u++)for(let v=0;v<w;v++){const x=Math.round(a+(d-a)*k/n)+u,y=Math.round(b+(e-b)*k/n)+v;s[x+','+y]=[x,y]}}this.mask(Object.values(s),c)}
 d(c,...q){for(const[x,y,w=1,h=1]of q)for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=this.L.get((y+j+this.oy)*W+x+i);if(o&&o[1]!='baju')this.set(x+i,y+j+this.oy,c,o[1],o[2])}}
 leg(x,c,ph,w=3,h=5,foot){const fr=x>=16,k=this.SC&&!this.front&&!this.bird?(fr?this.SC.sl:this.SC.hl):0,far=c==this.farc,sl=k?[far?dk(k,.35):k,h>4?3:Math.max(1,h-2)]:0;
  if(this.fly){if(this.bird){this.r(x-9,31+(ph?0:1),7,2,c);return}const y=28+(ph?1:-1),X=fr?x+3:x-5,n=fr?9:8;this.r(X,y,n,3,c);if(sl)for(let q=0;q<4;q++)for(let u=0;u<3;u++)this.set(fr?X+q:X+n-1-q,y+u+this.oy,sl[0],'baju');return}
  if(this.hop){const o=[0,2,1,-1][this.f]*(fr?1:-1);this.r(x+(this.w?o:0),G-h+1,w,h,c,{sl});return}
  const lift=this.w&&this.f%2&&((this.f==1)==!!ph)?2:0,sx=this.w&&!(this.f%2)?((this.f==0)==!!ph?1:-1):0,o=this.oy;this.oy=PAD;this.r(x+sx,G-h-lift+1,w,h,c,{sl});if(foot)this.r(x+sx,G-lift-(foot.h||1)+1,w+(foot.x||0),foot.h||1,foot.c,{flat:1});this.oy=o}
 eyes(x1,x2,y,c=INK){this.eye=[[x1,y],[x2,y]];this.ec=c}
 cheeks(c,...q){for(const[x,y]of q)this.d(c,[x,y,2,1])}
 mouth(x,y,c=INK){this.d(c,[x,y],[x+1,y+1],[x+2,y])}
}
// kerangka hewan berkaki empat
function quad(b,o){const c=o.c,lg=o.leg||c,s=b.t;b.farc=dk(lg,.35);
 b.leg(11,dk(lg,.35),0);b.leg(21,dk(lg,.35),1);o.tail&&o.tail(s);
 b.e(15,26,9,o.fat||6,o.body||c,{torso:0,tc:13});o.coat&&o.coat();b.extra();
 b.leg(7,lg,1,3,5,o.hoof);b.leg(18,lg,0,3,5,o.hoof);
 o.ears&&o.ears(s);b.e(23,17,8.4,7,o.hc||c,{head:1,ring:1});o.face&&o.face();
 b.eyes(21,28,16);b.a={...b.a,hx:23,hy:o.hy||10,nx:20,ny:24,nw:5,cx:20,cy:25,mz:[21,19,11,5],cup:[28,23],...(o.a||{})}}
const muz=(b,c,n=INK)=>{b.e(26,20,3.6,2.4,c,{flat:1});b.d(n,[25,18,3,1],[26,19]);b.d(INK,[25,21],[27,21])};
const up=(b,x)=>Object.assign(b.a,x);
const S=[];const add=(n,g,c,f,x={})=>S.push({n,g,c,draw:f,...x});
// ---- HEWAN
add('Kucing','hewan','#F2A65A',(b,c)=>quad(b,{c,tail:s=>b.l(b.fly?[[8,24],[5,21+s],[2,18-s]]:[[7,25],[3,22],[3+s,15]],c,3),ears:()=>{b.p([[15,15],[16,5],[22,11]],c);b.p([[25,10],[31,5],[32,15]],c);b.d('#F7B7B0',[17,9,2,3],[29,9,2,3])},coat:()=>b.d(dk(c,.3),[9,21,1,4],[12,20,1,4],[15,20,1,3]),face:()=>{b.d(dk(c,.3),[22,11,1,3],[24,11,1,2]);muz(b,'#FFF1DC','#E0757A')}}));
add('Shiba','hewan','#D9884A',(b,c)=>quad(b,{c,tail:s=>{b.e(5,19+(s>0?1:0),3.6,3.6,c);b.d('#FFF1DC',[4,19,2,2])},ears:()=>{b.p([[16,13],[17,6],[22,11]],c);b.p([[25,11],[30,6],[31,13]],c)},face:()=>{b.e(25,21,6,3,'#FFF1DC',{flat:1});b.d('#FFF1DC',[21,13,2,1],[28,13,2,1]);b.d(INK,[25,18,3,2],[25,21],[26,22],[27,21]);b.d('#F08F98',[26,23,2,1])}}));
add('Kelinci','hewan','#D9CFE0',(b,c)=>quad(b,{c,tail:()=>b.e(5,24,2.6,2.6,WH),ears:s=>{b.e(19,6,2,6,c);b.e(26+(s>0?1:0),6,2,6,c);b.d('#F5A9B8',[19,3,1,7],[26+(s>0?1:0),3,1,7])},face:()=>{b.e(26,20,3,2,WH,{flat:1});b.d('#E0757A',[25,19,2,1]);b.d(WH,[25,22,2,1]);b.cheeks('#F5A9B8',[21,20],[30,20])}}),{hop:1});
add('Rubah','hewan','#E8703A',(b,c)=>quad(b,{c,leg:'#5A3A46',tail:s=>{b.e(5,21+s,4.4,6,c);b.e(5,16+s,3,2.4,WH,{flat:1})},ears:()=>{b.p([[14,15],[16,3],[22,11]],c);b.p([[25,10],[31,3],[33,15]],c);b.d('#5A3A46',[16,5,1,3],[17,6,1,2],[31,5,1,3],[30,6,1,2])},face:()=>{b.p([[16,20],[22,18],[26,20],[30,18],[32,20],[26,25]],WH,{flat:1});b.d(INK,[25,20,3,1],[26,21])}}));
add('Panda','hewan','#F4F1EA',(b,c)=>quad(b,{c,leg:'#4A4458',ears:()=>{b.e(17,10,2.8,2.8,'#4A4458');b.e(29,10,2.8,2.8,'#4A4458')},coat:()=>b.C||b.d('#4A4458',[16,20,5,12]),face:()=>{b.e(21,17,2.4,2.8,'#4A4458',{flat:1});b.e(29,17,2.2,2.8,'#4A4458',{flat:1});b.d(INK,[25,20,2,1]);b.mouth(24,21)},tail:()=>b.e(6,23,2,2,c)}));
add('Beruang','hewan','#A9714B',(b,c)=>quad(b,{c,ears:()=>{b.e(17,10,3,3,c);b.e(29,10,3,3,c);b.d(lt(c,.45),[17,9,2,2],[29,9,2,2])},face:()=>muz(b,'#EBCBA2'),tail:()=>b.e(6,23,2,2,c)}));
add('Koala','hewan','#9BA6B5',(b,c)=>quad(b,{c,ears:()=>{b.e(14,13,4.2,4.2,c);b.e(32,13,3.4,4.2,c);b.e(14,13,2,2,'#F3D3D6',{flat:1});b.e(32,13,1.4,2,'#F3D3D6',{flat:1})},face:()=>{b.e(25,19,1.6,2.6,INK,{flat:1});b.d('#7C758C',[25,17]);b.d(INK,[24,23,3,1])}}));
add('Kapibara','hewan','#B0804F',(b,c)=>{b.leg(10,dk(c,.35),0,3,4);b.leg(21,dk(c,.35),1,3,4);b.e(14,25,11,7,c,{torso:0,tc:12});b.extra();b.leg(6,c,1,3,4);b.leg(17,c,0,3,4);b.e(20,12,1.8,2,dk(c));b.r(18,12,15,12,c,{head:1,ring:1,round:1});b.r(26,17,8,7,dk(c,.2),{round:1});b.d(INK,[31,18,2,1],[29,22,4,1]);b.eyes(21,28,15);up(b,{hx:24,hy:12,nx:19,ny:23,nw:5,bx:3,by:17,px:30,py:28,cx:20,cy:24,mz:[25,17,9,7],cup:[29,24]})});
add('Hamster','hewan','#F0B871',(b,c)=>{b.leg(12,'#F7B7B0',1,3,2);b.leg(21,'#F7B7B0',0,3,2);b.e(12,14,2.6,2.6,c);b.e(25,14,2.6,2.6,c);b.d('#F7B7B0',[12,14,2,2],[25,14,2,2]);b.e(18,24,11,10,c,{torso:28,head:1});b.C||b.e(20,29,7,4,'#FFF1DC',{flat:1});b.e(14,24,3.4,2.8,'#FFF1DC',{flat:1});b.e(27,24,2.4,2.8,'#FFF1DC',{flat:1});b.d('#E0757A',[20,22,2,1]);b.mouth(19,24);b.eyes(16,24,19);up(b,{hx:18,hy:15,nx:18,ny:28,nw:9,bx:4,by:20,px:28,py:29,cx:18,cy:28,mz:[14,22,12,4],cup:[25,25]})},{front:1});
add('Landak','hewan','#8A6248',(b,c)=>{for(const[x,p]of[[9,1],[14,0],[20,1],[25,0]])b.leg(x,'#D9AE84',p,3,3);const q=[];for(let i=0;i<=14;i++){const a=Math.PI*(1.1-i*.08),r=i%2?15:10.5;q.push([15+Math.cos(a)*r*1.02,29-Math.sin(a)*r*1.15])}q.push([24,32],[5,32]);b.p(q,c,{torso:23,xs:4});b.extra();b.C||b.d(lt(c,.35),[8,22,1,2],[12,19,1,2],[16,22,1,2],[11,26,1,2],[16,16,1,2],[19,19,1,2]);b.e(25,26,6.6,5.4,'#EFC79C',{head:1,ring:1});b.e(20,21,2,2,'#D9AE84');b.d(INK,[31,26,2,2]);b.mouth(27,29);b.cheeks('#F08F98',[22,28]);b.eyes(23,28,24);up(b,{hx:20,hy:18,nx:21,ny:30,nw:4,bx:1,by:18,px:30,py:30,hx:25,hy:21,cx:16,cy:25,mz:[25,26,8,4],cup:[30,29],nw2:1})});
add('Sapi','hewan','#F6F1E7',(b,c)=>quad(b,{c,hoof:{c:'#5A4A55'},tail:s=>{b.l([[7,23],[4,24],[4+s,29]],c,1);b.e(4+s,30,1,1.4,'#5A4A55')},coat:()=>b.C||(b.e(11,24,3,2.6,'#5A4A55',{flat:1}),b.e(18,29,2.4,1.6,'#5A4A55',{flat:1})),ears:()=>{b.p([[17,11],[16,5],[20,10]],'#E8D6A8');b.p([[27,10],[30,5],[30,11]],'#E8D6A8');b.e(14,14,2.6,1.6,'#5A4A55');b.e(33,14,2,1.6,c)},face:()=>{b.e(19,14,3,3.6,'#5A4A55',{flat:1});b.e(25,21,5.4,3,'#F3AFB1',{flat:1});b.d('#A85A68',[23,20,1,2],[27,20,1,2])}}),{light:1});
add('Domba','hewan','#F7F2E6',(b,c)=>{for(const[x,p]of[[11,0],[21,1],[8,1],[18,0]])b.leg(x,'#5B4B5E',p);b.p([[5,21],[7,17],[11,18],[13,16],[17,17],[20,16],[23,19],[24,23],[24,28],[21,31],[17,30],[14,32],[10,30],[6,31],[4,27],[5,24]],c,{torso:20,tc:12});b.extra();b.C||b.d(dk(c,.14),[8,21,2,1],[13,20,2,1],[10,26,2,1],[16,25,2,1],[7,28,1,1]);b.e(19,16,2.4,1.6,'#5B4B5E');b.e(26,18,5.6,6,'#6E5B70',{head:1,ring:1});b.e(21,12,2.8,2.6,c);b.e(25,11,3,2.8,c);b.e(29,12,2.4,2.4,c);b.d('#F3AFB1',[27,22,2,1]);b.eyes(24,29,17,'eye');up(b,{hx:25,hy:11,nx:22,ny:25,nw:4,bx:3,by:16,px:30,py:28,cx:22,cy:26,mz:[22,20,9,4],cup:[29,23]})});
add('Gajah','hewan','#8FA3C4',(b,c)=>{const s=b.t;b.leg(11,dk(c,.35),0,4);b.leg(20,dk(c,.35),1,4);b.l([[5,22],[3,24],[3+s,28]],c,1);b.e(14,24,10,8,c,{torso:0,tc:11});b.extra();b.leg(6,c,1,4,5,{c:'#EDEAF2'});b.leg(16,c,0,4,5,{c:'#EDEAF2'});b.e(24,16,7,7,c,{head:1,ring:1});b.l([[29,18],[31,22],[31,27],[33,28+s]],c,3);b.e(17,17,4.6,6,c,{ring:1});b.e(17,17,2.6,4,'#E9B8C4',{flat:1});b.d(WH,[27,22,3,1],[28,23,2,1]);b.eyes(23,28,14);up(b,{hx:24,hy:10,nx:22,ny:23,nw:4,bx:2,by:15,px:32,py:29,cx:20,cy:26,mz:[26,18,8,5],cup:[31,30]})});
add('Jerapah','hewan','#F2C14E',(b,c)=>{const s=b.t,p='#B4703A';b.leg(11,dk(c,.35),0,2,7);b.leg(20,dk(c,.35),1,2,7);b.l([[6,24],[4,27+s]],p,1);b.e(14,25,8.4,5,c,{torso:0,tc:13});b.extra();b.leg(8,c,1,2,7,{c:p});b.leg(17,c,0,2,7,{c:p});b.p([[17,25],[20,12],[26,12],[23,27]],c,{neck:1});b.C||b.d(p,[9,23,2,2],[13,26,2,2],[13,22,2,1]);b.d(p,[21,18,2,2],[20,22,2,2],[23,21,1,2]);b.r(22,5,1,4,p);b.r(26,5,1,4,p);b.d('#7A4322',[22,5],[26,5]);b.e(18,11,2,1.4,c);b.e(25,12,5.6,4.4,c,{head:1,ring:1});b.e(29,14,3.4,2.4,'#FBE3AE',{flat:1});b.d(INK,[31,13]);b.eyes(22,27,11);up(b,{hx:24,hy:9,nx:21,ny:21,nw:3,bx:3,by:16,px:27,py:28,cx:20,cy:27,mz:[25,13,9,4],cup:[29,17]})});
const bird=(b,c,o)=>{b.bird=1;b.leg(14,o.lg,1,2,4,{c:o.lg,x:2});b.leg(20,o.lg,0,2,4,{c:o.lg,x:2});o.tail&&o.tail();b.e(16,25,9,7,c,{torso:0,tc:16});b.extra();const wc=b.SC&&b.SC.sl||o.wing||dk(c,.14);o.crest&&o.crest();b.e(23,15,6.6,6.4,o.hc||c,{head:1,ring:!o.nr});o.beak();if(b.fly){b.f%2?b.p([[8,23],[17,23],[15,33],[9,36],[4,34]],wc,{ring:1}):b.p([[8,24],[17,24],[14,12],[8,7],[2,8]],wc,{ring:1})}else b.e(12,25-(b.w&&b.f%2),4.6,3.4,wc,{ring:1});b.eyes(21,26,13);up(b,{hx:22,hy:9,nx:21,ny:21,nw:4,bx:4,by:17,cx:20,cy:22,mz:[26,14,9,5],cup:[30,19]})};
add('Bebek','hewan','#FFD94F',(b,c)=>bird(b,c,{lg:'#F08A2E',tail:()=>b.p([[4,19],[10,21],[9,27]],c),crest:()=>b.l([[21,8],[23,6]],c,2),beak:()=>{b.r(28,15,6,3,'#F08A2E',{round:1});b.d(dk('#F08A2E'),[28,17,5,1]);b.cheeks('#F7A07A',[21,18])}}));
add('Ayam','hewan','#FBF3E4',(b,c)=>bird(b,c,{lg:'#F0A02E',tail:()=>{b.p([[2,15],[6,16],[12,24],[7,27]],c)},crest:()=>{for(const[x,y]of[[20,8],[23,6],[26,8]])b.e(x,y,1.8,2.6,'#E2504C')},beak:()=>{b.p([[28,14],[34,16],[28,18]],'#F0A02E');b.e(27,21,1.4,2,'#E2504C')}}));
add('Pinguin','hewan','#4D5F8C',(b,c)=>{b.leg(12,'#F0A02E',1,5,2);b.leg(20,'#F0A02E',0,5,2);const s=b.t;b.p([[7,20],[4,27+s],[6,29+s],[11,25]],dk(c,.15),{sl:b.C&&b.C.s&&[dk(b.C.s,.15),6]});b.e(18,21,10,13,c,{torso:24});b.C||b.e(20,26,7,7,WH,{flat:1});b.e(16,16,3.6,4,WH,{flat:1});b.e(24,16,3.6,4,WH,{flat:1});b.p([[18,18],[24,18],[21,21]],'#F0A02E');b.p([[28,20],[32,26-s],[30,28-s],[26,25]],c,{sl:b.C&&b.C.s&&[b.C.s,5]});b.cheeks('#F5A9B8',[14,20],[26,20]);b.head=new Set([...b.L.keys()].filter(p=>(p/W|0)<22+b.oy));up(b,{hl:9,hr:27,hx:18,hy:10,nx:18,ny:23,nw:9,bx:4,by:17,px:31,py:27,cx:18,cy:24,mz:[14,18,14,4],cup:[30,24]});b.eyes(16,23,15)},{front:1});
add('Burung Hantu','hewan','#A07A55',(b,c)=>{b.leg(13,'#F0A02E',1,3,2);b.leg(20,'#F0A02E',0,3,2);b.p([[8,16],[8,6],[16,11]],c);b.p([[21,11],[29,6],[29,16]],c);b.e(18.5,22,10.5,11.5,c,{torso:25,head:1});b.C||(b.e(18.5,28,6,5,'#EBCBA2',{flat:1}),b.d(c,[15,26],[18,26],[21,26],[16,29],[20,29]));b.e(14,18,4.4,4.4,'#FBE9C6');b.e(23,18,4.4,4.4,'#FBE9C6');b.p([[17,20],[21,20],[19,24]],'#F0A02E');b.e(8,25+(b.w&&b.f%2),2.4,5,dk(c,.2),{sl:b.C&&b.C.s&&[b.C.s,7]});b.e(29,25+(b.w&&b.f%2),2.4,5,dk(c,.2),{sl:b.C&&b.C.s&&[b.C.s,7]});b.eyes(14,22,17);up(b,{hl:9,hr:28,hx:18,hy:12,nx:18,ny:24,nw:9,bx:3,by:19,px:30,py:28,cx:18,cy:25,mz:[14,21,11,4],cup:[28,28]})},{front:1});
add('Kodok','hewan','#79B84A',(b,c)=>{const j=b.w&&b.f%2;b.e(8,30,4,3,dk(c,.15));b.leg(6,dk(c,.15),1,6,2);b.leg(22,c,0,6,2);b.e(17,27,11,7-(j?.6:0),c,{torso:28,tc:17});b.e(14,17,3.8,3.8,c);b.e(25,17,3.8,3.8,c);b.e(19.5,21,9.6,5.2,c,{head:1});b.e(14,17,2.6,2.6,WH,{flat:1});b.e(25,17,2.6,2.6,WH,{flat:1});b.C||b.e(20,30,7,3,'#E6F0B0',{flat:1});b.d(dk(c,.55),[13,23],[14,24,12,1],[26,23]);b.cheeks('#F28C7A',[11,22],[27,22]);b.eyes(14,25,16);up(b,{hx:19,hy:12,pt:11,nx:19,ny:27,nw:9,bx:3,by:20,px:28,py:28,cx:19,cy:27,mz:[12,22,16,4],cup:[27,27]})},{hop:1,front:1});
add('Kura-kura','hewan','#5FA35A',(b,c)=>{const k='#A8D58A';b.leg(7,dk(k,.2),0,4,4);b.leg(19,dk(k,.2),1,4,4);b.p([[4,29],[1,31],[5,32]],k);b.e(27,22,5.6,5.6,k,{head:1});b.r(6,28,19,4,'#EBD9A0',{round:1});b.p([[4,30],[5,23],[9,18],[14,16],[18,17],[22,21],[25,30]],c,{torso:18,tc:14,ring:1});b.extra();b.C||b.d(dk(c,.3),[10,20,1,4],[17,20,1,4],[11,24,6,1],[13,17,1,3],[7,26,3,1],[18,26,4,1],[13,25,1,4]);b.leg(9,k,1,4,3);b.leg(21,k,0,4,3);b.d(INK,[29,25,3,1]);b.cheeks('#F28C7A',[25,25]);b.eyes(25,30,20);up(b,{hx:27,hy:17,nx:25,ny:28,nw:3,bx:3,by:14,px:32,py:28,cx:20,cy:21,mz:[26,24,7,3],cup:[31,26]})});
add('Siput','hewan','#E58A5B',(b,c)=>{const s=b.w?b.f%2:0,k='#F6D9A0';b.oy=PAD;b.p([[2-s,35.6],[6,30],[22,29],[25,18],[31,18],[32,30],[33+s,35.6]],k,{torso:26,tc:28});b.l([[25,18],[24,12]],k,1);b.l([[30,18],[32,12]],k,1);b.e(24,11,1.6,1.6,k);b.e(32,11,1.6,1.6,k);b.e(28,21,4.4,5,k,{head:1});b.e(13,22,9.4,9.4,c,{ring:1});b.d(dk(c,.42),[8,17,8,1],[7,18,1,8],[16,18,2,1],[18,19,1,7],[8,26,2,1],[10,27,7,1],[17,26,1,1],[11,20,4,1],[10,21,1,3],[15,21,1,3],[12,24,3,1]);b.d(INK,[28,25,3,1]);b.cheeks('#F28C7A',[25,24]);b.eyes(26,30,20);up(b,{hx:28,hy:17,nx:28,ny:27,nw:4,bx:2,by:12,px:32,py:29,cx:28,cy:27,mz:[25,23,8,4],cup:[31,25],pk:[9,6]})},{front:1});
add('Axolotl','hewan','#F5A3BC',(b,c)=>{const s=b.t,g='#D9567F';for(const[x,p]of[[9,0],[19,1],[6,1],[16,0]])b.leg(x,p?c:dk(c,.3),p,3,3);b.p([[9,23],[1,19+s],[1,29+s],[9,31]],lt(c,.25));b.e(12,28,9,4.6,c,{torso:0,tc:11});b.extra();for(const[x,y]of[[13,15],[12,20],[14,25]])b.l([[18,21],[x,y+(s>0?1:0)]],g,2);for(const[x,y]of[[33,15],[34,21]])b.l([[29,21],[x,y+(s>0?1:0)]],g,2);b.e(23.5,21,8.6,7,c,{head:1,ring:1});b.d(dk(c,.55),[21,23],[22,24,5,1],[27,23]);b.cheeks('#EE6F93',[18,23],[28,24]);b.eyes(19,28,19);up(b,{hx:23,hy:15,nx:20,ny:28,nw:4,bx:2,by:18,px:28,py:30,cx:16,cy:27,mz:[17,22,13,5],cup:[29,26]})});
add('Paus','hewan','#5B9BE0',(b,c)=>{const s=b.t;b.p([[8,24],[1,15+s],[5,15+s],[7,18],[10,15+s],[12,17],[12,26]],c);b.p([[6,24],[9,18],[16,14],[25,14],[31,18],[33,24],[30,30],[22,33],[13,32],[8,29]],c,{torso:14,xs:2,xe:19,head:1});b.extra();b.C||b.p([[14,29],[33,25],[30,30],[22,33],[14,32]],'#E8F4FA',{flat:1});b.p([[16,29],[13,34-s],[20,31]],dk(c,.12));const y=b.f%2;b.l([[21,12],[21,9]],'#BFE8FA',1);b.d('#BFE8FA',[21,9]);b.l([[18,9+y],[19,7+y],[21,9]],'#BFE8FA',1);b.l([[24,9+y],[23,7+y],[21,9]],'#BFE8FA',1);b.d(INK,[27,25,4,1]);b.cheeks('#F5A9B8',[22,25]);b.eyes(22,29,21);up(b,{hl:11,hr:32,hx:21,hy:15,nx:20,ny:27,nw:11,bx:5,by:17,px:30,py:31,cx:18,cy:22,mz:[22,24,11,4],cup:[31,26],pk:[12,11]})},{fly:1});
add('Lebah','hewan','#FFC93C',(b,c)=>{const j=b.f%2;b.e(11,14-j,3.6,j?4.5:6,'#D4ECF7');b.e(17,13-j,3.6,j?4.5:6,'#E6F6FC');b.p([[6,23],[1,25],[6,27]],INK);b.e(15,25,9.6,7,c,{torso:0,tc:13});b.extra();b.C||b.d('#5A3E36',[8,20,2,11],[13,19,2,13],[18,19,2,12]);b.l([[23,14],[22,9]],'#5A3E36',1);b.l([[28,14],[31,9]],'#5A3E36',1);b.e(25,21,7,7,c,{head:1,ring:1});b.mouth(26,24);b.cheeks('#F28C7A',[22,24],[29,24]);b.eyes(23,28,19);up(b,{hx:25,hy:15,nx:21,ny:27,nw:5,bx:3,by:17,px:28,py:30,cx:17,cy:27,mz:[21,22,11,4],cup:[29,26],pk:[3,13]})},{fly:1});
const SP={Siput:[1.2,1.6],'Kura-kura':[3,2.6],Gajah:[7,5],Kapibara:[8,5.5],Koala:[8,5.5],Panda:[8,6],Beruang:[9,6],Hamster:[14,10],Kelinci:[19,7],Kodok:[14,6],Rubah:[15,8.5],Kucing:[13,8],Shiba:[14,8.5],Landak:[8,7],Pinguin:[8,7],Lebah:[15,10],Paus:[9,4],Axolotl:[7,5]};
S.forEach(s=>{[s.speed,s.fps]=SP[s.n]||[11,7];s.fly=s.fly||0;s.klik=['Kucing','Ayam'].includes(s.n)?'terbang':'lompat'});
// baju tambahan yang menjuntai (dipanggil tepat setelah badan digambar)
B.prototype.extra=function(){const c=this.SC,t=this.a.t;if(!c||!t||this.front)return;const has=(x,y)=>{const q=this.L.get((y+this.oy)*W+x);return q&&q[1]=='baju'};
 if(c.tutu){const X=t.x0+3;for(let x=X-2;x<X+4;x++){let a=99,z=0;for(let y=t.ty-2;y<=t.y1;y++)if(this.L.has((y+this.oy)*W+Math.max(x,X))&&this.L.get((y+this.oy)*W+Math.max(x,X))[2]){a=Math.min(a,y);z=Math.max(z,y)}const g=x<X+2?1:0;for(let y=a-g;y<=z+g+1;y++)this.set(x,y+this.oy,(x+y)%2?'#F7A8CB':'#FBD0E2','baju',1)}}
 if(c.drape)for(let x=t.x0+1;x<t.x1;x++){let z=0;for(let y=t.ty;y<=t.y1;y++)if(has(x,y))z=y;if(z)for(let y=z+1;y<=Math.min(t.y1+1,G-1);y++)this.set(x,y+this.oy,y==t.y1+1&&x%2?'#FFD35C':'#4A3990','baju',1)}
 if(c.cape){const s=this.w||this.fly?this.t:0,h=t.ty,f=this.fly?3:0,x1=Math.min(t.x1,t.xe+3);this.p([[x1-6,h],[x1-4,h+4],[t.x0+4,h+9-f],[t.x0-3,h+11+s-f*2],[t.x0-4,h+6+s-f],[t.x0+3,h]],'#D9363E',{ring:1,cp:1})}};
function render({shape=0,color,cloth=-1,acc=[],anim='idle',frame=0}){
 const s=S[shape],f=frame%4,w=anim=='walk',fly=anim=='fly',b=new B({f,w,fly,hop:s.hop,front:s.front,t:w||fly?[-1,0,1,0][f]:f==1||f==2?1:0,C:cloth>=0?A.CLOTHES[cloth]:null,SC:cloth>=0?SIDE[cloth]:null});
 b.oy=PAD+(fly?[0,-1,0,1][f]:s.fly?(w?[-3,-4,-3,-2]:[-3,-4,-4,-3])[f]:s.hop&&w?[0,-3,-5,-2][f]:w?-(f%2):0);
 const oy=b.oy;
 s.draw(b,color||s.c);b.oy=oy;const a=b.a,blink=!w&&!fly&&f==3;
 // mata
 b.eye.forEach(([x,y])=>{const lite=b.ec=='eye';for(let j=0;j<3;j++)for(let i=0;i<2;i++){if(blink&&j!=1)continue;b.set(x+i,y+j+oy,lite?(blink||i==0&&j>0||i==1&&j==1?'#FBF7EE':'#FBF7EE'):INK,'mata')}if(lite&&!blink){b.set(x+1,y+1+oy,INK,'mata');b.set(x+1,y+2+oy,INK,'mata')}else if(!blink)b.set(x,y+oy,'#FFFFFF','mata')});
 if(b.front&&b.C&&b.C.cape&&a.t&&s.n!='Siput')for(let y=0;y<9;y++)for(let x=0;x<3+(y>>1);x++){const X=a.t.x0-x+(y<3?1:0),Y=a.t.ty+y+oy,p=Y*W+X;if(!b.L.has(p)&&Y<=G+PAD)b.set(X,Y,x>1+(y>>1)?'#A82A35':'#D9363E','baju')}
 const inHead=(p,R)=>{const x=p%W,y=p/W|0;for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++)if(i*i+j*j<=R*R+.5&&b.head.has((y+j)*W+x+i))return true;return false};
 let hb=0,ht=99;for(const p of b.head){hb=Math.max(hb,p/W|0);ht=Math.min(ht,p/W|0)}const hc=(hb+ht)/2,neck=R=>[...b.L].filter(([p,q])=>q[2]&&!b.head.has(p)&&(p/W|0)>=hc-1&&inHead(p,R)).map(q=>q[0]);
 if(b.SC&&!b.front){if(b.SC.kr&&s.n!='Paus')for(const p of neck(b.SC.kw?2:1))if(b.L.get(p)[1]=='baju')b.L.set(p,[b.SC.kr,'baju',1]);
  if(s.n=='Paus'&&b.SC.kr)for(const[p,q]of b.L)if(q[1]=='baju'&&q[2]&&p%W>=18)b.L.set(p,[b.SC.kr,'baju',1]);
  if(b.SC.dada)b.SC.dada.forEach((r,y)=>[...r].forEach((ch,x)=>{const p=(a.cy+1+y+oy)*W+a.cx+x,q=b.L.get(p);if(CH[ch]&&q&&q[1]=='baju'&&q[2])b.L.set(p,[CH[ch],'baju',1])}))}
 // garis tepi
 const edge=()=>{const o=[];for(const[p,[c,l]]of b.L){const x=p%W;for(const[d,ok]of[[1,x<W-1],[-1,x>0],[W,p<W*(H-1)],[-W,p>=W]])if(ok&&!b.L.has(p+d))o.push([p+d,dk(c,.62)])}for(const[p,c]of o)if(!b.L.has(p))b.L.set(p,[c,'garis'])};
 edge();
 // aksesoris
 const put=(l,x,y,c)=>{if(c)b.set(x,y+oy,c,l)};
 for(const i of acc){const q=A.ACC[i];if(!q)continue;const l='aks: '+q.n,[e1,e2]=b.eye,ey=e1[1],mine=new Map,P=(x,y,c)=>{if(c&&x>=0&&x<W&&y+oy>=0&&y+oy<H){mine.set((y+oy)*W+x,c)}};
  const HW=(a.hr??a.hx+8)-(a.hl??a.hx-8)+1,has=(x,y)=>b.L.has((y+oy)*W+x),tag=(x,y)=>{const v=b.L.get((y+oy)*W+x);return v&&v[2]};
  if(q.a){const n=q.a[0].length,m=q.a.length,z=q.cover?Math.max(.72,Math.min(1.25,(HW+1)/15)):HW<13?.8:1,N=Math.round(n*z),M=Math.max(q.cover?3:3,Math.round(m*z)),by=a.hy+(q.cover?1:2),off=q.cover?0:Math.round(HW*.33);for(let j=0;j<M;j++)for(let k=0;k<N;k++){const ch=q.a[Math.min(m-1,Math.floor((j+.5)/M*m))][Math.min(n-1,Math.floor((k+.5)/N*n))];if(K[ch])P(a.hx+off-(N>>1)+k,by-M+1+j,K[ch])}}
  if(q.f=='phone'){const pd=a.pt?1:0,hl=(a.hl??a.hx-8)-pd,hr=(a.hr??a.hx+8)+pd,cx=(hl+hr)/2,rx=(hr-hl)/2,top=a.pt??ht-oy-1,ry=ey+1-top;for(let k=0;k<=90;k++){const t=Math.PI*k/90;P(Math.round(cx-Math.cos(t)*rx),Math.round(ey+1-Math.sin(t)*ry),'#E4E7EE')}for(const x of[hl-1,hr-1])for(let y=0;y<5;y++)for(let k=0;k<3;k++)P(x+k,ey-1+y,(x==hl-1?k==0:k==2)?'#AE3338':'#E2504C')}
  if(q.f=='glass'){const un=[b.L.get((ey-1+oy)*W+e1[0]),b.L.get((ey+3+oy)*W+e1[0])].filter(Boolean).map(v=>hex(v[0])),GR=un.some(v=>Math.hypot(v[0]-255,v[1]-211,v[2]-92)<95)?'#2F5FC4':'#FFD35C';for(const[x]of[e1,e2])for(let y=-1;y<4;y++)for(let k=-1;k<3;k++)if(!((y==-1||y==3)&&(k==-1||k==2))){const rim=y==-1||y==3||k==-1||k==2;P(x+k,ey+y,rim?GR:y==1&&blink||!blink&&!(y==0&&k==0)?INK:'#FFFFFF')}for(let x=e1[0]+3;x<e2[0]-1;x++)P(x,ey+1,GR)}
  if(q.f=='shade'){for(let x=e1[0]-2;x<=e2[0]+3;x++)P(x,ey-1,INK);for(const[x]of[e1,e2])for(let y=0;y<3;y++)for(let k=-1;k<3;k++)if(!(y==2&&(k==-1||k==2)))P(x+k,ey+y,y==0&&k==0?'#A6A0C4':INK)}
  if(q.f=='mask'){const[x0,y0,mw,mh]=a.mz;for(let y=0;y<mh;y++)for(let x=0;x<mw;x++)if(!(y==mh-1&&(x==0||x==mw-1)))P(x0+x,y0+y,y%2?'#BFE3EA':'#EEF9FB');for(let x=(a.hl??x0-3)+1;x<x0;x++)if(b.head.has((y0+1+oy)*W+x))P(x,y0+1,'#D5EEF2')}
  const fl=b.front&&s.n!='Siput',band=fl?[...b.L.keys()].filter(p=>{const y=(p/W|0)-oy,x=p%W;return(y==a.ny-1||y==a.ny)&&x>=a.hl&&x<=a.hr&&b.L.get(p)[1]!='garis'}):s.n=='Paus'?[...b.L.keys()].filter(p=>b.L.get(p)[2]&&p%W>=17&&p%W<=19):neck(2).filter(p=>b.L.get(p)[1]!='garis');
  let AX=fl?a.nx:a.cx,AY=fl?a.ny:a.cy;if(s.n=='Paus'){AX=18;AY=27}else if(!fl&&band.length){AY=Math.max(...band.map(p=>p/W|0));const z=band.filter(p=>(p/W|0)>=AY-1).map(p=>p%W);AX=Math.round(z.reduce((m,v)=>m+v,0)/z.length);AY-=oy}
  if(q.f=='scarf'){for(const p of band)if(b.L.get(p)[1]!='garis'){const x=p%W;P(x,(p/W|0)-oy,(x+(s.n=='Paus'?(p/W|0):0))%4<2?'#E2504C':'#F7F4EC')}const X=fl?a.nx-5:AX-1,Y=fl?a.ny+1:Math.min(AY+1,G-5);for(let y=0;y<5;y++)for(let x=0;x<3;x++)if(!(y==4&&x==1))P(X+x,Y+y,y%2?'#F7F4EC':'#E2504C')}
  if(q.f=='bow'){for(const p of band)if(!fl&&b.L.get(p)[1]!='garis'&&s.n!='Paus'&&inHead(p,1))P(p%W,(p/W|0)-oy,'#AE3338');['rr..rr','rrRRrr','rr..rr'].forEach((r,y)=>[...r].forEach((ch,x)=>P(AX-2+x,AY-1+y,K[ch])))}
  if(q.f=='coffee'){const[cx,cy]=a.cup,x0=Math.min(cx,W-6);for(let y=0;y<5;y++)for(let x=0;x<4;x++)P(x0+x,cy+y,y==0?'#F7F4EC':y==2||y==3?'#8A5A3B':'#EADBC2');const sx=x0+3+(f>>1);if(!has(sx,cy-2)&&!has(sx,cy-3))P(sx,cy-3,'#C9CDD8')}
  const T=a.t,col=x=>{for(let y=0;y<G;y++)if(tag(x,y)||fl&&has(x,y))return y;return T.ty};
  if(q.f=='balloon'){const x0=0,y0=1+(f>>1)-(T.ty<22?4:0),fy=a.ny+2,ax=fl?Math.min(...[...b.L.keys()].filter(p=>(p/W|0)==fy+oy).map(p=>p%W))+1:a.pk?a.pk[0]+1:T.x0+3,ay=fl?fy:a.pk?a.pk[1]+7:col(ax)+1,sy=y0+7,n=Math.max(ay-sy,1);for(let y=sy;y<=ay;y++)P(Math.round(x0+2+(ax-x0-2)*((y-sy)/n)**1.6),y,'#C9CDD8');P(ax,ay,'#F0608A');P(ax+1,ay,'#F0608A');[[1,3],[0,5],[0,5],[0,5],[0,5],[1,3],[2,1]].forEach(([o,n],y)=>{for(let x=0;x<n;x++)P(x0+o+x,y0+y,y==1&&x==1?'#FFD9E6':x==n-1&&n>1?'#C83E68':'#F0608A')})}
  if(q.f=='pack'){const box=(X,Y,beh)=>{for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(!((y==0||y==7)&&(x==0||x==7))&&!(beh&&has(X+x,Y+y)))P(X+x,Y+y,y==0||x==7?'#4FC2AE':y==4?(x==3||x==4?'#FFF1B8':'#FFD35C'):x==0||y==7?'#1F7A6C':'#2FA08E')};
   if(fl){const ys=[...b.L.keys()].filter(p=>{const y=(p/W|0)-oy;return y>=a.ny-4&&y<=a.ny+3}).map(p=>p%W);box(Math.max(0,Math.min(...ys)-4),a.ny-4,1);for(const d of[-6,5])for(let y=0;y<6;y++)if(has(a.nx+d,a.ny+y))P(a.nx+d,a.ny+y,'#1F7A6C')}
   else{const X=a.pk?a.pk[0]:T.x0+1,Y=a.pk?a.pk[1]:col(X+4)-3;if(s.n=='Jerapah'){for(const[p,v]of b.L)if(v[2]&&v[1]!='garis'&&(p/W|0)-oy==20+Math.max(0,(p%W)-18>>1))P(p%W,(p/W|0)-oy,'#1F7A6C')}else if(s.n!='Siput'&&s.n!='Paus')for(const p of neck(1))if(b.L.get(p)[1]!='garis')P(p%W,(p/W|0)-oy,'#1F7A6C');box(X,Y)}}
  for(const p of mine.keys())for(const d of[1,-1,W,-W])if(!mine.has(p+d)&&p+d>=0&&p+d<W*H&&!(d==1&&p%W==W-1)&&!(d==-1&&p%W==0)&&!['glass','shade'].includes(q.f)&&!(mine.get(p)=='#C9CDD8'&&q.f=='coffee')&&!(q.f=='balloon'&&(p/W|0)>7+oy))b.L.set(p+d,[dk(mine.get(p),.62),l]);
  for(const[p,c]of mine)b.L.set(p,[c,l])}
 const by={};for(const[p,[c,l]]of b.L)(by[l]??=new Map).set(p,c);
 const out=['garis','badan','baju','mata',...acc.map(i=>'aks: '+A.ACC[i].n)].filter(k=>by[k]).map(k=>({name:k,px:by[k]}));out.cup=[a.cup[0],a.cup[1]+oy];return out}
return{W,H,G,SHAPES:S,COLORS:[['Asli',''],...A.COLORS],CLOTHES:A.CLOTHES,ACC:A.ACC,render};
})();
export default PX;
