// These three helpers are reused from the original world-ui.js.
(function(){
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const titleCase=v=>String(v??'').replace(/(^|[\s/\-])(\p{L})/gu,(_,space,letter)=>space+letter.toUpperCase());
  function icon(kind){return `<span class="solid-icon" aria-hidden="true">${window.FutureIcons?.[kind]||window.FutureIcons?.network||'<span>●</span>'}</span>`;}
  window.WorldUI={esc,titleCase,icon};
})();
