(function(){
  document.documentElement.setAttribute('data-theme','dark');
  try{localStorage.setItem('ndp-theme-dawn','dark');}catch(e){}
  var m=document.querySelector('meta[name="color-scheme"]');
  if(m)m.setAttribute('content','dark');
  document.addEventListener('DOMContentLoaded',function(){
    var p=location.pathname;
    if(/^\/(account|console|contract)(\/|$)/.test(p))return;
    var btn=document.createElement('button');
    btn.id='supportDot';btn.type='button';
    btn.setAttribute('aria-haspopup','dialog');
    btn.innerHTML='<i></i>Technical support';
    var pop=document.createElement('div');
    pop.id='supportPop';pop.hidden=true;
    pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Technical support');
    pop.innerHTML='<button class="sp-x" type="button" aria-label="Close">&times;</button>'
      +'<b>Technical support</b>'
      +'<img src="/wechat-qr.jpg" alt="WeChat technical support QR code">'
      +'<span>WeChat: scan to add us.</span>'
      +'<a href="mailto:hisoaaronc@gmail.com">hisoaaronc@gmail.com</a>';
    document.body.appendChild(btn);document.body.appendChild(pop);
    function toggle(open){pop.hidden=!open;btn.setAttribute('aria-expanded',open?'true':'false');}
    btn.addEventListener('click',function(e){e.stopPropagation();toggle(pop.hidden);});
    pop.querySelector('.sp-x').addEventListener('click',function(){toggle(false);});
    document.addEventListener('click',function(e){if(!pop.hidden&&!pop.contains(e.target))toggle(false);});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')toggle(false);});
  });
})();
