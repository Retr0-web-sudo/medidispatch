const {JSDOM,VirtualConsole}=require('jsdom');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const path=require('node:path');
const test=require('node:test');
const root=path.join(__dirname,'..');

function open(relative,{thin=false}={}){
  const errors=[];
  const virtualConsole=new VirtualConsole();
  // jsdom 20 does not support every modern CSS at-rule. This suite tests DOM interactions, not layout.
  virtualConsole.on('jsdomError',e=>{if(e.message!=='Could not parse CSS stylesheet')errors.push(e.message);});
  const dom=new JSDOM(readFileSync(path.join(root,relative),'utf8'),{
    runScripts:'dangerously', virtualConsole, pretendToBeVisual:true,
    beforeParse(window){
      window.matchMedia=()=>({matches:true});
      window.IntersectionObserver=undefined; // fallback path
      // Canvas is cosmetic; stub in jsdom, which cannot render it.
      if(thin)window.HTMLCanvasElement.prototype.getContext=()=>({fillRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},arc(){},fill(){}});
    }
  });
  return {dom,document:dom.window.document,errors};
}

for(const relative of ['index.html']){
  test(relative+' — labelled, manually navigable simulation',()=>{
    const {dom,document:d,errors}=open(relative);
    try{
      assert.match(d.querySelector('.demo-disclaimer').textContent,/Design simulation only/);
      const next=d.getElementById('demoNext'),prev=d.getElementById('demoPrev');
      assert.equal(prev.disabled,true); assert.equal(next.disabled,false);
      const active=()=>d.querySelector('.demo-step.on').dataset.step;
      assert.equal(active(),'0');
      for(let step=1;step<6;step++){
        next.click(); assert.equal(active(),String(step));
        assert.equal(d.getElementById('demoPosition').textContent,`Step ${step+1} of 6`);
      }
      assert.equal(next.disabled,true); next.click(); assert.equal(active(),'5');
      for(let step=4;step>=0;step--){prev.click(); assert.equal(active(),String(step));}
      assert.equal(prev.disabled,true); prev.click(); assert.equal(active(),'0');
      assert.equal(d.querySelector('.demo-status .rec').textContent,'SIMULATION');
      const menu=d.getElementById('menuBtn');menu.click();
      assert.equal(menu.getAttribute('aria-expanded'),'true');
      assert.equal(menu.getAttribute('aria-label'),'Close menu');
      d.dispatchEvent(new dom.window.KeyboardEvent('keydown',{key:'Escape'}));
      assert.equal(menu.getAttribute('aria-expanded'),'false');
      assert.equal(d.activeElement,menu);
      assert.deepEqual(errors,[]);
    }finally{dom.window.close();}
  });
}
