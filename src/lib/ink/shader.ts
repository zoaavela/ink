export const VERTEX = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'

/*
 * Un seul programme, six motifs. Chaque motif renvoie une intensité (0 = fond
 * clair, 1 = teinte moyenne, au-delà = teinte profonde). Jusqu'à deux motifs
 * sont mélangés pendant une transition ; hors transition, un seul est calculé.
 * La densité des formes est la même partout : `k` donne les unités de bruit par pixel
 * du canvas, calculées pour une hauteur de référence de 880 px à l'écran. Un petit
 * panneau montre donc un morceau du même motif, sans zoom.
 * Le grain et la poussière ne sont pas calculés ici : ils sont en surcouche CSS.
 * Le hash est sans sinus (Dave Hoskins), stable en mediump comme en highp.
 * Le même calcul est porté en JavaScript dans scripts/ink-cpu.mjs pour les
 * images de partage : toute modification ici doit y être reportée.
 */
export const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 r;
uniform float t;
uniform float k;
uniform float S[2];
uniform float M[2];
uniform float W[2];
uniform vec3 L[2];
uniform vec3 Mi[2];
uniform vec3 D[2];

float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<6;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
float fc(vec2 p){float v=0.,a=.5;for(int i=0;i<3;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v*1.14;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}

float taches(vec2 p,float s){
 vec2 q=vec2(fb(p+s),fb(p+s+5.2));
 float f=fb(p*1.1+q*1.6+vec2(t*.015,-t*.01));
 return smoothstep(.47,.6,f)+smoothstep(.62,.75,f)*.6;
}

float marbrures(vec2 p,float s){
 vec2 q=vec2(fc(p*.7+s),fc(p*.7+s+5.2));
 float f=fc(p*.85+q*2.4+vec2(t*.015,-t*.01));
 float b=sin(f*17.+q.x*2.)*.5+.5;
 return smoothstep(.08,.92,b)*.95+smoothstep(.8,1.,b)*.25;
}

float pelage(vec2 p,float s){
 vec2 w=p+(vec2(fc(p*.8+s),fc(p*.8+s+5.2))-.5)*1.1;
 float m=fc(p*.7+s+9.);
 float ang=.5+fc(p*.45+s*1.7)*1.3;
 vec2 u=rot(ang)*w*vec2(6.,12.);
 vec2 c=floor(u);
 vec2 f=fract(u)-.5-(vec2(h(c+s),h(c+s+7.3))-.5)*.36;
 float rad=max((.1+.22*h(c+3.1))*smoothstep(.2,.62,m)*1.25,.001);
 float dots=1.-smoothstep(rad*.55,rad,length(f));
 vec2 e=p-vec2(1.4,1.5)-vec2(sin(s),cos(s*1.3))*.4;
 float st=smoothstep(.68,.95,sin(atan(e.y,e.x+.0001)*26.+3.*n(e*3.))*.5+.5);
 float body=smoothstep(.35,.8,m);
 return clamp(dots*1.1+st*.3*body*(1.-dots)+.22*body,0.,1.25);
}

float spirale(vec2 p,float s){
 vec2 e=p-(vec2(1.25,1.3)+vec2(sin(s),cos(s*1.7))*.25);
 float rr=length(e);
 float a=atan(e.y,e.x+.0001);
 float ph=a*2.+log(rr+.08)*3.4-t*.05+fc(p*.9+s)*2.6;
 float band=smoothstep(.1,.9,sin(ph)*.5+.5);
 float dens=band*(1.-smoothstep(.5,3.,rr));
 float stip=step(h(floor(p*72.)+s),dens);
 return stip*.95+dens*dens*.3;
}

float fleur(vec2 p,float s){
 vec2 e=p-(vec2(1.25,1.3)+vec2(cos(s*1.3),sin(s))*.3);
 e+=(vec2(fc(p*1.3+s),fc(p*1.3+s+3.7))-.5)*.28;
 float rr=length(e);
 float a=atan(e.y,e.x+.0001);
 float R1=.95*(.3+.7*pow(abs(cos(a*3.5+s)),.75))+.06*sin(a*5.+s*3.);
 float R2=.55*(.3+.7*pow(abs(cos(a*2.5+s*2.+1.)),.8));
 float o1=1.-smoothstep(R1-.14,R1+.16,rr);
 float o2=1.-smoothstep(R2-.1,R2+.12,rr);
 float v=o1*(.32+.38*(1.-clamp(rr/R1,0.,1.)))+o2*.4+(1.-smoothstep(0.,.17,rr))*.45;
 v*=.88+.12*sin(a*14.+fc(e*2.)*6.);
 float pr=exp(-max(rr-R1*.85,0.)*2.8)*(.35+.9*fc(p*1.7+s+2.))*smoothstep(R1*.8,R1*1.1,rr);
 float sp=step(1.-pr*.2,h(floor(p*90.)+s*3.));
 vec2 g=p*36.;
 vec2 gc=floor(g);
 vec2 lf=fract(g)-.5-(vec2(h(gc+1.1),h(gc+2.2))-.5)*.4;
 float big=step(1.-pr*.1,h(gc+s+5.1))*(1.-smoothstep(.1,.22,length(lf)));
 return clamp(v,0.,1.1)+sp*.9+big;
}

float cellule(vec2 w,float s){
 vec2 i=floor(w),f=fract(w);
 float d1=9.,d2=9.;
 for(int y=-1;y<=1;y++){for(int x=-1;x<=1;x++){
  vec2 g=vec2(float(x),float(y));
  vec2 o=vec2(h(i+g+s),h(i+g+s+7.7));
  o=.5+.42*sin(t*.25+6.2832*o);
  vec2 dv=g+o-f;
  float d=dot(dv,dv);
  if(d<d1){d2=d1;d1=d;}else if(d<d2){d2=d;}
 }}
 float c1=sqrt(d1),c2=sqrt(d2);
 return (1.-smoothstep(.1,.8,c1))*.55+(1.-smoothstep(0.,.3,c2-c1))*.45;
}

float cellules(vec2 p,float s){
 vec2 q=vec2(fc(p*.9+s),fc(p*.9+s+5.2));
 vec2 w=p*1.9+q*1.2;
 return clamp(cellule(w,s)*.75+cellule(rot(.9)*w*.62+4.3,s+11.)*.6,0.,1.2);
}

float ink(vec2 p,float s,float m){
 if(m<.5)return taches(p,s);
 if(m<1.5)return marbrures(p,s);
 if(m<2.5)return pelage(p,s);
 if(m<3.5)return spirale(p,s);
 if(m<4.5)return fleur(p,s);
 return cellules(p,s);
}

vec3 paint(float v,vec3 l,vec3 m,vec3 d){
 vec3 c=mix(l,m,clamp(v,0.,1.));
 return mix(c,d,clamp(v-.85,0.,1.)*1.4);
}

void main(){
 vec2 p=(gl_FragCoord.xy-.5*r)*k+vec2(1.25,1.3);
 vec3 c=vec3(0.);
 for(int i=0;i<2;i++){
  if(W[i]>0.){
   c+=W[i]*paint(ink(p,S[i],M[i]),L[i],Mi[i],D[i]);
  }
 }
 gl_FragColor=vec4(c,1.);
}
`
