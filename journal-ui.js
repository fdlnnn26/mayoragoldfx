/* Journal UI mobile (kartu, tab bawah, tombol Log Trade) + Scan screenshot trade via AI */
(function(){'use strict';
if(window.MayoraJournalUI)return;
var CSS='.ju-scan{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 14px;margin-bottom:14px;border:1px dashed rgba(201,168,76,.5);border-radius:14px;background:rgba(201,168,76,.06)}'+
'.ju-scan button{border:1px solid rgba(201,168,76,.55);background:rgba(201,168,76,.12);color:#F0D98A;border-radius:12px;padding:9px 16px;font-size:.82rem;font-weight:600;cursor:pointer}'+
'.ju-st{flex:1;min-width:150px;font-size:.8rem;color:var(--text2,#9C9CA3);line-height:1.6}.ju-st.err{color:#FF6B6B}.ju-st.ok{color:#3DDC97}'+
'.ju-hl{box-shadow:0 0 0 2px rgba(61,220,151,.55)!important}';
var $=function(i){return document.getElementById(i)};
function css(){if($('ju-style'))return;var s=document.createElement('style');s.id='ju-style';s.textContent=CSS;document.head.appendChild(s)}


/* kecilkan gambar sebelum dikirim (hemat kuota & cepat) */
function shrink(file){return new Promise(function(ok,no){
  var im=new Image(),u=URL.createObjectURL(file);
  im.onload=function(){var m=1600,k=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
    c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.85).split(',')[1])};
  im.onerror=function(){no(new Error('Gambar tidak bisa dibaca'))};im.src=u})}

function setV(id,v){var e=$(id);if(!e||v===null||v===undefined||v==='')return false;
  if(e.tagName==='SELECT'&&![].some.call(e.options,function(o){return o.value===String(v)}))return false;
  e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));e.classList.add('ju-hl');return true}

async function scan(file,st){
  st.className='ju-st';st.textContent='Membaca screenshot…';
  try{
    var b64=await shrink(file),h={'Content-Type':'application/json'};
    try{if(window._curUser&&window._curUser.getIdToken)h['Authorization']='Bearer '+await window._curUser.getIdToken()}catch(_){}
    var r=await fetch('/api/gemini',{method:'POST',headers:h,body:JSON.stringify({mode:'ocr',prompt:'ocr',image:b64,mimeType:'image/jpeg'})});
    var j=await r.json();if(!r.ok)throw new Error(j.error||'Gagal membaca gambar');
    var d=JSON.parse(String(j.text).replace(/```json|```/g,'').trim());
    if(d.error)throw new Error('Ini sepertinya bukan screenshot trade.');
    document.querySelectorAll('.ju-hl').forEach(function(e){e.classList.remove('ju-hl')});
    var sym=String(d.symbol||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(sym==='GOLD')sym='XAUUSD';
    var got=[setV('f-sym',sym),setV('f-dir',d.dir),setV('f-entry',d.entry),setV('f-exit',d.exit),setV('f-sl',d.sl),setV('f-tp',d.tp),setV('f-size',d.size),setV('f-date',d.date)].filter(Boolean).length;
    if(d.entry&&d.exit&&$('f-notes')&&!$('f-notes').value)$('f-notes').value='Auto-scan dari screenshot'+(d.profit!=null?' (profit tertera: '+d.profit+')':'');
    window._jrSync&&window._jrSync();
    st.className='ju-st '+(got?'ok':'err');
    st.textContent=got?got+' kolom terisi (disorot hijau). Cek lagi sebelum simpan, AI bisa salah baca.':'Tidak ada data yang terbaca. Coba screenshot yang lebih jelas.';
    if(d.symbol&&!$('f-sym').classList.contains('ju-hl'))st.textContent+=' Symbol "'+d.symbol+'" belum ada di daftar, pilih manual.';
  }catch(e){st.className='ju-st err';st.textContent=e.message||'Gagal'}
}

function mountScan(){
  var sym=$('f-sym');if(!sym||document.querySelector('.ju-scan'))return;
  var body=sym.closest('.modal-body');if(!body)return;
  var w=document.createElement('div');w.className='ju-scan';
  w.innerHTML='<button type="button">Isi otomatis dari screenshot</button><div class="ju-st">Opsional: upload screenshot trade dari MT4/MT5/broker, form terisi otomatis. Tinggal dicek lagi.</div><input type="file" accept="image/*" hidden>';
  var inp=w.querySelector('input'),st=w.querySelector('.ju-st');
  w.querySelector('button').onclick=function(){inp.click()};
  inp.onchange=function(){if(inp.files[0])scan(inp.files[0],st);inp.value=''};
  body.insertBefore(w,body.firstChild);
  window._juPick=function(){inp.click()};
}


css();mountScan();
window.MayoraJournalUI={scan:scan};
})();
