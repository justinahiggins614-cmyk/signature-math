/* Separate phone-app install + SW registration (scope = this app folder). */
(function(){var deferred=null;
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();deferred=e;
 var b=document.getElementById("installBtn");if(b){b.hidden=false;b.onclick=function(){deferred&&deferred.prompt()}}});
if("serviceWorker" in navigator){window.addEventListener("load",function(){
 navigator.serviceWorker.register("sw.js").catch(function(){})})}})();
