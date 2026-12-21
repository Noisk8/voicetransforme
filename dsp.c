// Independent real-time voice effects, no Roland firmware or assets.
extern double pow(double,double);
extern double log(double);
extern double sin(double);
extern double cos(double);
#define PI 3.141592653589793
#define N 262144
#define B 12
static float in[256],out[256],p[24],voice[N],echo[N],rev[N],det[512],co[B][3],mod[B][2],car[B][2],env[B],form[B][2],fenv[B];
static float rate,low,smooth,detLow,f0,pk,comb,fb,phase[5],freqPhase[4];
static unsigned pos,dp,ds,divisor;
float *input(void){return in;}
float *output(void){return out;}
float *params(void){return p;}
float peak(void){return pk;}
float pitch_hz(void){return f0;}
static float absf(float x){return x<0?-x:x;}
static float clamp(float x,float lo,float hi){return x<lo?lo:x>hi?hi:x;}
static float soft(float x){return x/(1+absf(x));}
static float midi(float n){return 440*(float)pow(2,(n-69)/12);}
static float ratio(float n){return (float)pow(2,n/12);}
static float wrap(float x){return x>=1?x-1:x<0?x+1:x;}
static float rd(float *buf,float del){
 unsigned n=(unsigned)del;float f=del-n;
 return buf[(pos-n)&(N-1)]*(1-f)+buf[(pos-n-1)&(N-1)]*f;
}
void init(float s){
 rate=s;smooth=1;divisor=(unsigned)(s/10000+.5);if(divisor<1)divisor=1;
 const float centers[B]={125,180,260,370,520,740,1040,1470,2100,3000,4250,6000};
 for(int i=0;i<B;i++){
  float f=centers[i];if(f>rate*.39)f=rate*.39;
  float w=2*PI*f/rate,a=sin(w)/4.4f;
  co[i][0]=a/(1+a);co[i][1]=2*cos(w)/(1+a);co[i][2]=(a-1)/(1+a);
 }
}
static float band(float x,int i,float pair[2]){
 float w=x+co[i][1]*pair[0]+co[i][2]*pair[1];
 float y=co[i][0]*(w-pair[1]);pair[1]=pair[0];pair[0]=w;return y;
}
static float shifted(float dry,float r,int lane){
 float span=rate*.031f;
 phase[lane]=wrap(phase[lane]+(1-r)/span);
 float a=phase[lane],b=wrap(a+.5f);
 float w=1-absf(2*a-1);
 float wet=w*rd(voice,8+a*span)+(1-w)*rd(voice,8+b*span);
 float m=clamp(absf(r-1)*90,0,1);
 return dry+m*(wet-dry);
}
static void estimate(void){
 float fs=rate/divisor,v=0;
 for(int j=0;j<112;j++){float x=det[(dp-1-j)&511];v+=x*x;}
 if(v<.007f){f0=0;return;}
 int min=(int)(fs/470),max=(int)(fs/75);if(min<5)min=5;if(max>238)max=238;
 float score[241],best=.0f;int lag0=0;
 for(int lag=min;lag<=max;lag++){
  float xy=0,a=0,b=0;
  for(int j=0;j<112;j+=2){
   float x=det[(dp-1-j)&511],y=det[(dp-1-j-lag)&511];
   xy+=x*y;a+=x*x;b+=y*y;
  }
  float q=xy>0? (2*xy/(a+b+.000001f)):0;score[lag]=q;
  if(q>best){best=q;lag0=lag;}
 }
 if(best<.67f){f0=0;return;}
 for(int l=min+1;l<max;l++){if(score[l]>.71f&&score[l]>best*.90f&&score[l]>=score[l-1]&&score[l]>=score[l+1]){lag0=l;break;}}
 float lag=lag0;
 if(lag0>min&&lag0<max){float a=score[lag0-1],b=score[lag0],c=score[lag0+1],d=a-2*b+c;
  if(absf(d)>.0001f)lag+=clamp(.5f*(a-c)/d,-.5f,.5f);}
 float hz=fs/lag;f0=f0>0&&absf(f0-hz)<35?f0*.32f+hz*.68f:hz;
}
static int nearest(float note,int key){
 const int scale[12]={1,0,1,0,1,1,0,1,0,1,0,1};
 int n=(int)(note+.5f);for(int d=0;d<7;d++){
 int a=n-d,b=n+d;if(scale[(a-key+120)%12])return a;if(scale[(b-key+120)%12])return b;
 }return n;
}
static int degrees(int n,int key,int d){
 int s=d<0?-1:1;if(d<0)d=-d;
 while(d>0){n+=s;if(nearest(n,key)==n)d--;}return n;
}
void process(int count){
 if(count>256)count=256;
 int robot=p[8],mega=p[9],voc=p[10],harm=p[11],bypass=p[12];
 int rv=p[13],mv=p[14],vv=p[15],hv=p[16],sp=p[17],nn=p[19]; if(nn<0)nn=0;if(nn>4)nn=4;
 float note=f0>0?(float)(69+12*log(f0/440)/log(2.0)):48+p[4];
 float q=nearest(note,(int)p[4]),corr=f0>0?(q-note)*p[5]:0;
 float bot=nn?p[20]:48+p[4];if(!nn){if(rv==1)bot-=12;if(rv==2)bot+=12;}
 if((robot||nn)&&f0>0)corr=clamp(bot-note,-12,12);
 float wanted=ratio(clamp(p[2]+corr,-22,22));
 float h[4]={1,1,1,1};int nh=hv>=2?2:1;
 if(nn){nh=nn;for(int i=0;i<nh;i++)h[i]=ratio(clamp(p[20+i]-note,-18,18));}
 else{h[0]=ratio(degrees(q,p[4],hv==0?4:2)-q);
  h[1]=ratio(degrees(q,p[4],hv==2?-3:4)-q);}
 int ncar=nn?nn:1;float hz[4];
 for(int i=0;i<ncar;i++)hz[i]=midi((nn?p[20+i]:bot)+p[2])/rate;
 float fc=440*ratio(p[3]*1.2f),lp=clamp(6.28318f*fc/rate,.001f,.5f);
 float amp=clamp(p[0],0,4),vol=clamp(p[1],0,1),bal=clamp(p[6],0,1),space=clamp(p[7],0,1);
 float dt=sp==3?.32f:sp==2?60/clamp(p[18],40,240):.19f;
 float fast=1.0f/rate,peak0=0;
 for(int j=0;j<count;j++,pos++){
   float dry=clamp(in[j]*amp,-2,2);if(absf(dry)>peak0)peak0=absf(dry);
   detLow+=.21f*(dry-detLow);if(++ds>=divisor){ds=0;det[dp++&511]=detLow;if((dp&255)==0)estimate();}
   voice[pos&(N-1)]=dry;smooth+=(wanted-smooth)*.004f;if(smooth<.25f)smooth=.25f;
   float y=shifted(dry,smooth,0);
   low+=lp*(y-low);float tone=p[3]*.073f;
   if(absf(tone)>.005f){
     float bands[B], sh=0;
     for(int b=0;b<B;b++){
       bands[b]=band(y,b,form[b]);
       float amp=absf(bands[b]);fenv[b]+=(amp-fenv[b])*.008f;
     }
     for(int b=0;b<B;b++){
       float where=clamp(b-tone*2.8f,0,B-1.001f);int a=(int)where;float t=where-a;
       float desired=fenv[a]+t*(fenv[a+1]-fenv[a]);
       float g=clamp((desired+.005f)/(fenv[b]+.005f),.25f,3.3f);
       sh+=bands[b]*(g-1);
     }
     y+=.76f*sh;
   }
   if(harm){float choir=0;for(int i=0;i<nh;i++)choir+=shifted(dry,h[i],i+1);
     y=y*.63f+choir*(.53f/nh);}
   if(robot&&rv==3){float old=rd(voice,rate*.024f);fb=soft(y+fb*.64f+old*.35f);y=y*.54f+fb*.78f;}
   if(voc){
    float carrier=0;
    for(int i=0;i<ncar;i++){float f=freqPhase[i]=wrap(freqPhase[i]+hz[i]);
     carrier+=vv==1?(1-4*absf(f-.5f)):vv==2?(f<.32f?1:-1):vv==3?(f<.12f?1:-.35f):(2*f-1);}
    float v=0;carrier/=ncar;
    for(int i=0;i<B;i++){
     float m=absf(band(y,i,mod[i]));env[i]+=(m-env[i])*(m>env[i]?.035f:.003f);
     v+=env[i]*band(carrier,i,car[i])*(vv==3&&i>5?1.6f:1);
    }
    y=soft(v*(vv==2?18:13))*1.46f+.06f*y;
   }
   if(mega){
    float l=clamp((mv==1?2800:1700)*6.28f*fast,.01f,.95f);comb+=l*(y-comb);
    if(mv==2){y=.65f*y+.55f*rd(voice,rate*.015f+(pos%8000)*.014f);}
    else if(mv==3){y*=((pos/(unsigned)(rate*.055f))&1)?.15f:1.2f;}
    else{y=soft((comb-.57f*low)*(mv==1?3.7f:5.8f))*.83f;}
   }
   float fx=0;
   if(sp==0){fx=(rd(rev,.031f*rate)+rd(rev,.043f*rate)+rd(rev,.059f*rate)+rd(rev,.071f*rate))*.25f;
    rev[pos&(N-1)]=y+fx*.72f;}
   else {fx=rd(echo,clamp(dt*rate,1,N-2));echo[pos&(N-1)]=y+(sp==3?soft(fx*1.8f)*.80f:fx*(sp==2?.58f:.38f));}
   y+=fx*space*.8f;
   float signal=(bypass?dry:dry+(y-dry)*bal)*vol;
   out[j]=absf(signal)>.83f?clamp(signal,-.97f,.97f):signal;
 }
 pk=peak0;
}
