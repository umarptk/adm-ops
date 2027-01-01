'use strict';
const $=id=>document.getElementById(id);
const names=['Pemantauan sensor','Pemeriksaan pasang surut','Analisis event','Kontrol kualitas','Berita acara','Arsip gabungan'];
const shifts=['Pagi','Sore','Malam'], times=['07.00 – 15.00','15.00 – 23.00','23.00 – 07.00'];
let shift, done, copied, online, events, archive;
function reset(){
 shift=0; done=[true,true,true,true,false,false]; copied=''; online=true;
 events=['SIM-001 · M 3.1 · 2/2 tujuan terverifikasi']; archive=[];
 $('notes').value='';render();
}
function render(){
 const n=done.filter(Boolean).length, s=shift%3, next=shifts[(s+1)%3];
 $('title').textContent='Dinas '+shifts[s];
 $('time').textContent='TIM '+['ALFA','BRAVO','CHARLIE'][s]+'   /   '+times[s];
 $('lead').textContent=n===6?'Siap serah terima':(6-n)+' pekerjaan tersisa';
 $('summary').textContent=n===6?'Salin draf sebelum menyelesaikan dinas.':'Berikutnya · '+names[done.indexOf(false)];
 $('score').textContent=Math.round(100*n/6)+'%';
 $('score').parentNode.style.setProperty('--pct',$('score').textContent);
 $('count').textContent=n+' / 6';
 $('list').replaceChildren(...names.map((name,i)=>{
 const label=document.createElement('label'), c=document.createElement('input'),state=document.createElement('span');
 c.type='checkbox'; c.checked=done[i];
 c.onchange=()=>{done[i]=c.checked;copied='';render();$('list').children[i].firstChild.focus()};
 label.className='task'; state.textContent=done[i]?'Selesai':'Terbuka';label.append(c,name,state);return label;
 }));
 $('state').textContent=online?'Terhubung · simulasi':'Offline · data terakhir';
 $('outage').textContent=online?'Putus koneksi':'Sambungkan';
 $('event').disabled=!online;
 $('feed').style.whiteSpace='pre-line';$('feed').textContent=events.join('\n');
 $('draft').textContent=['[DEMO] '+shifts[s]+' → '+next,n+'/6 pekerjaan selesai',...names.filter((_,i)=>!done[i]).map(x=>'• '+x+' masih terbuka'),$('notes').value.trim()||'Tanpa catatan tambahan'].join('\n');
 $('finish').disabled=n!==6||copied!==$('draft').textContent;
 $('hint').textContent=n<6?'Selesaikan daftar pekerjaan untuk beralih dinas.':$('finish').disabled?'Salin draf terbaru untuk melanjutkan.':'Draf tersalin. Dinas berikutnya · '+next;
 $('history').replaceChildren(...archive.map((x,i)=>{const d=document.createElement('details'),s=document.createElement('summary'),p=document.createElement('pre');s.textContent='#'+(archive.length-i)+' · '+x.split('\n')[0];p.textContent=x;d.append(s,p);return d}));
 if(!archive.length)$('history').textContent='Belum ada pergantian dinas.';
}
$('copy').onclick=async()=>{
 const text=$('draft').textContent;
 try{await navigator.clipboard.writeText(text)}catch{
 const t=document.createElement('textarea');t.value=text;document.body.append(t);t.select();const ok=document.execCommand('copy');t.remove();
 if(!ok){$('hint').textContent='Izinkan akses clipboard lalu coba lagi.';return}
 }
 if($('draft').textContent===text){copied=text;render();$('hint').textContent='Draf tersalin. '+($('finish').disabled?'Selesaikan pekerjaan lalu salin ulang.':'Siap beralih dinas.')}
};
$('finish').onclick=()=>{if($('finish').disabled||copied!==$('draft').textContent)return;archive.unshift(copied);shift++;copied='';done.fill(false);$('notes').value='';render()};
$('event').onclick=()=>{if(!online)return;events.unshift('SIM-'+String(events.length+1).padStart(3,'0')+' · M 2.8 · 1/2 terverifikasi · 1 perlu verifikasi');render()};
$('outage').onclick=()=>{online=!online;render()};
$('theme').onclick=()=>{$('theme').textContent=document.body.classList.toggle('dark')?'Tema terang':'Tema gelap'};
$('notes').oninput=()=>{copied='';render()};$('reset').onclick=reset;reset();

/* Display-only route. Never establishes a session or grants real access. */
const viaPortal = {'#demo-operator':'Operator','#demo-admin':'Admin'}[location.hash];
if(viaPortal) $('demo-mode').textContent = 'SIMULASI PORTAL / ' + viaPortal;
