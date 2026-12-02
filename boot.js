// Restore this tab's choices when the page is refreshed. Storage is optional.
(function(){
  try{
    const saved=JSON.parse(sessionStorage.getItem('future2048-day-teaser-v1')||'null');
    if(saved)window.FutureQuiz.restore(saved);
  }catch{}
  document.getElementById('mainView').innerHTML=window.FutureQuiz.render();
  window.FutureQuiz.watchLayout();
})();
