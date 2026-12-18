/* Animasi scroll + pencarian user */
(function(){
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting){e.target.classList.add('fx-in');io.unobserve(e.target);}
    });},{threshold:.2});
    document.querySelectorAll('section:not(#hero) h2, .feat-row, .faq-item').forEach(function(el){io.observe(el);});
  }
  var box=document.getElementById('user-search'),list=document.getElementById('user-list'),none=document.getElementById('user-none');
  if(!box||!list)return;
  function filter(){
    var q=box.value.trim().toLowerCase(),items=list.querySelectorAll('.user-item'),n=0;
    items.forEach(function(it){
      var ok=it.querySelector('.user-info-col').textContent.toLowerCase().indexOf(q)>-1;
      it.style.display=ok?'':'none'; if(ok)n++;
    });
    none.hidden=!(items.length&&!n);
  }
  box.addEventListener('input',filter);
  new MutationObserver(filter).observe(list,{childList:true});
})();
