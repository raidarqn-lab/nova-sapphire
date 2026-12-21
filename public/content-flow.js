// Each destination owns its first paint, even if a refresh replaces its DOM.
// The final state is normal layout. Motion never controls data, focus or access.
const seen=new Set(),running=new Map();
let motion;
export function settlePage(){
 for(const animation of running.values())animation.cancel();
 running.clear();
}
function settle(event){
 for(const [node,animation] of running){
  const target=node.closest('button,a')||node;
  if(target.contains(event.target))animation.cancel();
 }
}

export function arrive(key,...nodes){
 if(seen.has(key))return;
 const group=nodes.filter(node=>node?.isConnected&&!node.closest('[hidden]'));
 if(!group.length)return;
 seen.add(key);
 if(!motion){
  motion=matchMedia('screen and (prefers-reduced-motion: no-preference)');
  motion.addEventListener?.('change',settlePage);
  document.addEventListener('visibilitychange',settlePage);
  document.addEventListener('focusin',settle,true);
  document.addEventListener('pointerdown',settle,true);
 }
 if(!motion.matches||document.hidden)return;
 for(const [i,node] of group.entries()){
  if(!node.animate||node.matches(':focus-within,:active')||node.closest('button:focus,button:active'))continue;
  if([...running.keys()].some(other=>other.contains(node)||node.contains(other)))continue;
  // A moving ancestor would also move the hit area of its controls. Keep
  // those groups in place and reserve the small lift for copy and artwork.
  const controls='a,button,input,select,textarea,summary,[tabindex]';
  const steady=node.matches(controls)||node.querySelector(controls);
  const frames=steady?[{opacity:.58},{opacity:1}]:[{opacity:.48,translate:'0 4px'},{opacity:1,translate:'none'}];
  const animation=node.animate(frames,{
   id:'nova-enter-'+key,delay:Math.min(i,2)*40,duration:240,fill:'backwards',easing:'cubic-bezier(.22,.72,.24,1)'
  });
  running.set(node,animation);
  animation.onfinish=animation.oncancel=()=>{if(running.get(node)===animation)running.delete(node)};
 }
}
