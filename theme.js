(function(){
  var KEY='ndp-theme-dawn',saved=null;
  try{saved=localStorage.getItem(KEY);}catch(e){}
  var theme=(saved==='light'||saved==='dark')?saved:'light';
  document.documentElement.setAttribute('data-theme',theme);
  function sync(){
    var m=document.querySelector('meta[name="color-scheme"]');
    if(m)m.setAttribute('content',theme);
    var b=document.getElementById('themeBtn');
    if(b){b.textContent=theme==='dark'?'☀ Day':'☾ Night';
      b.setAttribute('aria-pressed',theme==='light'?'true':'false');
      b.setAttribute('aria-label',theme==='dark'?'Switch to day mode':'Switch to night mode');}
  }
  document.addEventListener('DOMContentLoaded',function(){
    var b=document.createElement('button');
    b.id='themeBtn';b.type='button';
    b.addEventListener('click',function(){
      theme=theme==='dark'?'light':'dark';
      document.documentElement.setAttribute('data-theme',theme);
      try{localStorage.setItem(KEY,theme);}catch(e){}
      sync();
    });
    document.body.appendChild(b);sync();
  });
})();
