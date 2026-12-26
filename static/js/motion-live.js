/* TradeVault always-on live motion scene; no polling, canvas or animation framework. */
(function(){
 "use strict";
 if(window.__tvAmbientScene)return;window.__tvAmbientScene=true;
 var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 var roots=".app-shell,.tv-site,.tv-authwrap";
 function mount(root){
  if(root.querySelector(":scope > .tv-motion-scene"))return;
  var scene=document.createElement("div");scene.className="tv-motion-scene";scene.setAttribute("aria-hidden","true");
  ["tv-orb-a","tv-orb-b","tv-orb-c","tv-light-ribbon"].forEach(function(name){var layer=document.createElement("span");layer.className=name;scene.appendChild(layer);});
  root.insertBefore(scene,root.firstChild);
 }
 function scan(node){
  if(!node||node.nodeType!==1)return;
  if(node.matches&&node.matches(roots))mount(node);
  if(node.querySelectorAll)node.querySelectorAll(roots).forEach(mount);
 }
 function start(){document.querySelectorAll(roots).forEach(mount);}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
 var observer=new MutationObserver(function(records){records.forEach(function(record){record.addedNodes.forEach(scan);});});
 observer.observe(document.documentElement,{childList:true,subtree:true});
 if(reduce){observer.disconnect();return;}
 document.addEventListener("visibilitychange",function(){document.documentElement.classList.toggle("tv-motion-hidden",document.hidden);},{passive:true});
})();
