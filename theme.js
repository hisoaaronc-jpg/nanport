(function(){
  document.documentElement.setAttribute('data-theme','dark');
  try{localStorage.setItem('ndp-theme-dawn','dark');}catch(e){}
  var m=document.querySelector('meta[name="color-scheme"]');
  if(m)m.setAttribute('content','dark');
})();
