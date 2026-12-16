// Пучки нитей проходят по общим гребням. На слабом устройстве остаётся статичный кадр.
(() => {
  createRibbon(document.querySelector('#wave'));
  const pricingWave=document.createElement('canvas');
  document.querySelector('.contours').append(pricingWave);
  createRibbon(pricingWave,true);
})();
function createRibbon(canvas, compact=false){
  const gl = canvas.getContext('webgl', { alpha:true, antialias:true, powerPreference:'low-power' });
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let program, buffer, ctx, clock;
  if (gl) {
    program = gl.createProgram();
    function attach(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    attach(gl.VERTEX_SHADER, `
      attribute vec2 position;
      attribute vec2 strand;
      varying lowp vec4 tint;
      uniform float time;
      void main(){
        float x=position.x, u=strand.y;
        float w=smoothstep(.32,.92,x);
        float shift=w*(.033*sin(time+u*5.+x*8.)+.022*cos(time*.7+x*14.-u*3.));
        float sheen=.98+.32*cos(time*1.6-x*13.+u*3.);
        float seam=.49+.24*sin(x*9.+time*.52);
        float warmth=exp(-40.*(u-seam)*(u-seam));
        vec3 metal=mix(vec3(.12,.15,.19),vec3(.85,.31,.095),warmth);
        float opacity=strand.x*sheen*1.65;
        tint=vec4(metal*opacity,opacity);
        gl_Position=vec4(x*2.-1.,1.-(position.y+shift)*2.,0.,1.);
      }`);
    attach(gl.FRAGMENT_SHADER, `
      varying lowp vec4 tint;
      void main(){ gl_FragColor=tint; }`);
    gl.linkProgram(program);
    gl.useProgram(program);
    clock=gl.getUniformLocation(program,'time');
    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for(const [name,size,offset] of [['position',2,0],['strand',2,8]]){
      const attr=gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(attr);
      gl.vertexAttribPointer(attr,size,gl.FLOAT,false,16,offset);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  } else ctx = canvas.getContext('2d');
  const {sin,cos,exp,pow} = Math;
  const count=compact ? 154 : 355, samples=compact ? 200 : 325;
  const vertices=new Float32Array(count*(samples+3)*4);
  function build() {
    const mobile=innerWidth<=760;
    const t=0;
    let k=0;
    if(gl) gl.clear(gl.COLOR_BUFFER_BIT);
    else ctx.clearRect(0,0,canvas.width,canvas.height);
    for(let j=0;j<count;j++){
      const u=j/(count-1), v=u-.5, seed=sin(j*435.76);
      if(ctx) ctx.beginPath();
      for(let i=-1;i<=samples+1;i++){
        const x=Math.max(0,Math.min(i/samples,1));
        const a=x+.024*v*sin(t+u*5)+.01*sin(t+u*3);
        const crest=exp(-pow((a-.881-.16*v)/.149,2));
        const back=exp(-pow((a-.605+.048*v)/.092,2));
        const amp=.07+.93/(1+exp(-16*(x-.56)));
        const fold=sin(u*4.4+x*12+t*.65);
        const y=.88-.033*sin(x*14-.97+t*.33)-crest*(.565+.056*sin(t+u*4))
          -.116*back+amp*(v*.46*fold+.099*sin(u*5.2+x*9+t*.52)+.014*seed)
          +.024*cos(22*x+u*4+t*.6);
        const light=.5+.5*cos(u*5+x*13+t*.55);
        const alpha=i<0||i>samples?0:Math.min(1,x*2)*(.34+amp*1.14)*(.024+.06*light+.018*seed);
        if(gl){
          vertices[k++]=x;vertices[k++]=y;
          const value=alpha*(compact ? .77 : mobile ? .51 : 1)*canvas.width/canvas.clientWidth;
          vertices[k++]=value;vertices[k++]=u;
        }else ctx.lineTo(x*canvas.width,y*canvas.height);
      }
      if(ctx){ctx.strokeStyle=(j%5<2?'rgba(181,74,27,.16)':'rgba(40,47,51,.13)');ctx.stroke()}
    }
    if(gl){
      gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
      draw(0);
    }
  }
  function draw(now){
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(clock, now*(compact ? .00028 : .00052));
    gl.drawArrays(gl.LINE_STRIP,0,vertices.length/4);
  }
  let frame, last=0, visible=!compact;
  function tick(now){
    if(now-last>40){draw(now);last=now}
    frame=requestAnimationFrame(tick);
  }
  function refresh(){
    cancelAnimationFrame(frame);
    if(!visible||document.hidden||!canvas.clientWidth)return;
    const scale=Math.min(2,devicePixelRatio);
    canvas.width=canvas.clientWidth*scale;
    canvas.height=canvas.clientHeight*scale;
    if(gl)gl.viewport(0,0,canvas.width,canvas.height);
    build();
    if(gl&&!motion.matches&&!navigator.connection?.saveData)frame=requestAnimationFrame(tick);
  }
  new ResizeObserver(refresh).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(canvas);
  motion.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',refresh);
  refresh();
}
