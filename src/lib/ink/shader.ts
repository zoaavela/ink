export const VERTEX = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'

/*
 * Un programme par motif : seul le motif affiché est compilé, les autres le sont à
 * la demande. Le bruit vient d'une texture 256 x 256 tuilable (voir scripts/ink-noise.mjs),
 * lue au plus quatre fois par pixel :
 *   T(p) : champs fractals lissés, R et G (6 octaves), B (3 octaves, lisse)
 *   H(c) : bruit blanc au centre du texel c (canal A), un hasard par cellule
 * Le shader ne calcule que les formes d'encre : le grain et la poussière sont en surcouche CSS.
 * Chaque programme écrit sa couleur avec l'alpha `A` : deux programmes se mélangent
 * pendant une transition, grâce au mélange de la carte graphique.
 * Le même calcul est porté en JavaScript dans scripts/ink-cpu.mjs : toute modification
 * ici doit y être reportée.
 *
 * La densité des formes est la même partout : `k` donne les unités de bruit par pixel
 * du canvas, pour une hauteur de référence de 880 px à l'écran.
 */
const PRELUDE = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 r;
uniform float t;
uniform float k;
uniform float S;
uniform float A;
uniform vec3 L;
uniform vec3 Mi;
uniform vec3 D;
uniform sampler2D N;

vec4 T(vec2 p){return texture2D(N,p*.125);}
float H(vec2 c){return texture2D(N,(mod(c,256.)+.5)/256.).a;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
`

const MODES = [
  // 0 taches : deux lectures
  `
float ink(vec2 p,float s){
 vec2 q=T(p+s).xy;
 float f=T(p*1.1+q*1.6+vec2(t*.015,-t*.01)+3.7).x+(H(floor(gl_FragCoord.xy))-.5)*.008;
 return smoothstep(.51,.64,f)+smoothstep(.66,.79,f)*.6;
}`,
  // 1 marbrures : trois lectures, champ lisse
  `
float ink(vec2 p,float s){
 vec2 q=vec2(T(p*.7+s).z,T(p*.7+s+5.2).z);
 float f=T(p*.85+q*2.4+vec2(t*.015,-t*.01)).z;
 float b=sin(f*27.+q.x*3.)*.5+.5;
 return smoothstep(.08,.92,b)*.95+smoothstep(.8,1.,b)*.25;
}`,
  // 2 pelage : quatre lectures
  `
float ink(vec2 p,float s){
 vec4 a=T(p*.8+s);
 vec2 w=p+(vec2(a.z,a.x)-.5)*1.1;
 float m=T(p*.7+s+9.).z;
 vec2 u=rot(.5+m*1.3)*w*vec2(6.,12.);
 vec2 c=floor(u);
 float w1=H(c+floor(s*7.));
 float w2=H(c+floor(s*7.)+vec2(37.,17.));
 vec2 f=fract(u)-.5-(vec2(w1,w2)-.5)*.36;
 float rad=max((.1+.22*fract(w1*13.7+w2*7.3))*smoothstep(.2,.62,m)*1.25,.001);
 float dots=1.-smoothstep(rad*.55,rad,length(f));
 vec2 e=p-vec2(1.4,1.5)-vec2(sin(s),cos(s*1.3))*.4;
 float st=smoothstep(.68,.95,sin(atan(e.y,e.x+.0001)*26.+3.*a.z)*.5+.5);
 float body=smoothstep(.35,.8,m);
 return clamp(dots*1.1+st*.3*body*(1.-dots)+.22*body,0.,1.25);
}`,
  // 3 spirale : deux lectures
  `
float ink(vec2 p,float s){
 vec2 e=p-(vec2(1.25,1.3)+vec2(sin(s),cos(s*1.7))*.25);
 float rr=length(e);
 float a=atan(e.y,e.x+.0001);
 float ph=a*2.+log(rr+.08)*3.4-t*.05+T(p*.9+s).z*2.6;
 float band=smoothstep(.1,.9,sin(ph)*.5+.5);
 float dens=band*(1.-smoothstep(.5,3.,rr));
 float stip=step(H(floor(p*72.)+floor(s*13.)),dens);
 return stip*.95+dens*dens*.3;
}`,
  // 4 fleur : quatre lectures
  `
float ink(vec2 p,float s){
 vec2 e=p-(vec2(1.25,1.3)+vec2(cos(s*1.3),sin(s))*.3);
 vec4 a=T(p*1.3+s);
 e+=(vec2(a.z,T(p*1.3+s+3.7).z)-.5)*.28;
 float rr=length(e);
 float ang=atan(e.y,e.x+.0001);
 float R1=.95*(.3+.7*pow(abs(cos(ang*3.5+s)),.75))+.06*sin(ang*5.+s*3.);
 float R2=.55*(.3+.7*pow(abs(cos(ang*2.5+s*2.+1.)),.8));
 float o1=1.-smoothstep(R1-.14,R1+.16,rr);
 float o2=1.-smoothstep(R2-.1,R2+.12,rr);
 float v=o1*(.32+.38*(1.-clamp(rr/R1,0.,1.)))+o2*.4+(1.-smoothstep(0.,.17,rr))*.45;
 v*=.88+.12*sin(ang*14.+a.z*6.);
 float pr=exp(-max(rr-R1*.85,0.)*2.8)*(.35+.9*a.z)*smoothstep(R1*.8,R1*1.1,rr);
 float sp=step(1.-pr*.2,H(floor(p*90.)+floor(s*3.)));
 vec2 g=p*36.;
 float hb=H(floor(g)+floor(s*5.));
 vec2 lf=fract(g)-.5-(vec2(fract(hb*17.3),fract(hb*91.7))-.5)*.4;
 float big=step(1.-pr*.1,hb)*(1.-smoothstep(.1,.22,length(lf)));
 return clamp(v,0.,1.1)+sp*.9+big;
}`,
  // 5 cellules : trois lectures, lignes de niveau du bruit
  `
float ink(vec2 p,float s){
 vec4 q=T(p*.9+s);
 vec2 w=p*3.4+vec2(q.z,q.x)*1.6;
 float a=T(w).x;
 float b=T(rot(.9)*w*.62+4.3).y;
 float la=smoothstep(.42,.58,a)*.45+(1.-smoothstep(0.,.05,abs(a-.5)))*.5;
 float lb=smoothstep(.42,.58,b)*.35+(1.-smoothstep(0.,.05,abs(b-.5)))*.45;
 return clamp(la*.8+lb*.7,0.,1.2);
}`,
]

const MAIN = `
vec3 paint(float v,vec3 l,vec3 m,vec3 d){
 vec3 c=mix(l,m,clamp(v,0.,1.));
 return mix(c,d,clamp(v-.85,0.,1.)*1.4);
}

void main(){
 vec2 p=(gl_FragCoord.xy-.5*r)*k+vec2(1.25,1.3);
 gl_FragColor=vec4(paint(ink(p,S),L,Mi,D),A);
}
`

export const MODE_COUNT = MODES.length

export function fragmentFor(mode: number): string {
  return PRELUDE + (MODES[mode] ?? MODES[0]) + MAIN
}
