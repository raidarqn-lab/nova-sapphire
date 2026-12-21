// Data entrances belong to the first result. Page transitions belong to
// navigation and may repeat without replaying a result or its chart.
const seen=new Set(),running=new Map(),waiting=new Map();
let motion;
export function settlePage(){
 waiting.clear();
 for(const animation of running.values())animation.cancel();
 running.clear();
}
function settle(event){
 for(const [node,animation] of running){
  const target=node.closest('button,a')||node;
  if(target.contains(event.target))animation.cancel();
 }
}
export function revealPage(){
 document.documentElement.removeAttribute('data-nova-pending');
 for(const [key,nodes] of waiting)arrive(key,...nodes);
 waiting.clear();
}
function allowed(){
 if(!motion){
  motion=matchMedia('screen and (prefers-reduced-motion: no-preference)');
  motion.addEventListener?.('change',settlePage);
  document.addEventListener('visibilitychange',settlePage);
  document.addEventListener('focusin',settle,true);
  document.addEventListener('pointerdown',settle,true);
 }
 return motion.matches&&!document.hidden;
}
function play(node,id,frames,duration,delay=0){
 if(!node.animate||node.matches(':focus-within,button:active,a:active,summary:active')||node.closest('button:focus,button:active'))return;
 running.get(node)?.cancel();
 const animation=node.animate(frames,{
  id,duration,delay,fill:'backwards',easing:'cubic-bezier(.22,.62,.32,1)'
 });
 running.set(node,animation);
 animation.onfinish=animation.oncancel=()=>{if(running.get(node)===animation)running.delete(node)};
}
export function turnPage(key,panel){
 if(allowed())play(panel,'nova-page-'+key,[{opacity:.38},{opacity:1}],280);
}
// Deliberately opening another event or guide is distinct from filtering it.
export function selectContent(key,panel){
 if(seen.has(key))turnPage(key,panel);
 else arrive(key,panel);
}
export function arrive(key,...nodes){
 if(seen.has(key))return;
 const group=nodes.filter(node=>node?.isConnected&&!node.closest('[hidden]'));
 if(!group.length)return;
 // Keep just the latest render of each group until the sign-in screen clears.
 if(document.documentElement.hasAttribute('data-nova-pending')){
  waiting.set(key,group);return;
 }
 seen.add(key);
 if(!allowed())return;
 for(const [i,node] of group.entries()){
  // A fast response can arrive during its card entrance. Let the new values
  // appear independently, starting a little brighter inside a fading parent.
  const nested=[...running.keys()].some(parent=>parent.contains(node));
  const controls='a,button,input,select,textarea,summary,[tabindex]';
  const steady=node.matches(controls)||node.querySelector(controls);
  const opacity=nested ? .44 : .16;
  const frames=steady?[{opacity},{opacity:1}]:[{opacity,translate:'0 8px'},{opacity:1,translate:'none'}];
  play(node,'nova-enter-'+key,frames,410,Math.min(i,2)*72);
 }
}
