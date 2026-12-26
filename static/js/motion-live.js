/* TradeVault live motion controller: lightweight, no animation framework or polling. */
(function(){
  "use strict";
  if(window.__tradeVaultLiveMotion)return;
  window.__tradeVaultLiveMotion=true;
  var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var coarse=window.matchMedia&&window.matchMedia("(pointer: coarse)").matches;
  var selectors=".surface-card,.overview-card,.stat-card,.chart-card,.panel,.auth-card,.tv-feature,.tv-stat,.tv-dash,.tv-authcard,.tv-cta,.profile-monogram";
  function setPaused(){document.body.classList.toggle("tv-motion-paused",document.hidden);}
  document.addEventListener("visibilitychange",setPaused,{passive:true});
  setPaused();
  if(reduce)return;
  var nodes=document.querySelectorAll(selectors);
  if("IntersectionObserver" in window){
    var observer=new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          entry.target.classList.add("tv-motion-enter");
          observer.unobserve(entry.target);
        }
      });
    },{threshold:.08,rootMargin:"0px 0px -28px 0px"});
    nodes.forEach(function(node){observer.observe(node);});
  }else{nodes.forEach(function(node){node.classList.add("tv-motion-enter");});}
  if(!coarse){
    var tiltNodes=document.querySelectorAll(".surface-card,.overview-card,.stat-card,.chart-card,.tv-feature,.tv-stat,.tv-dash,.tv-authcard");
    tiltNodes.forEach(function(node){
      node.classList.add("tv-live-tilt");
      node.addEventListener("pointermove",function(event){
        if(event.pointerType==="touch")return;
        var r=node.getBoundingClientRect(),x=(event.clientX-r.left)/r.width-.5,y=(event.clientY-r.top)/r.height-.5;
        node.style.setProperty("--tv-tilt-x",(x*3.2).toFixed(2)+"deg");
        node.style.setProperty("--tv-tilt-y",(-y*3.2).toFixed(2)+"deg");
      },{passive:true});
      node.addEventListener("pointerleave",function(){
        node.style.setProperty("--tv-tilt-x","0deg");node.style.setProperty("--tv-tilt-y","0deg");
      },{passive:true});
    });
  }
})();
