(function(){
  'use strict';
  const data=window.FutureQuizData;
  // The preview includes original explanations for the first two choices.
  // The other four explanations stay in the full experience.
  function resolve(answers){
    const choices=data.questions.map((q,i)=>q.options.find(o=>o.id===answers[i]));
    return choices.every(Boolean)?{choices}:null;
  }
  if(typeof document==='undefined'){if(typeof module!=='undefined')module.exports={resolve};return;}
  const U=window.WorldUI;let layoutObserver=null,layoutFrame=0;let index=0,answers=[],result=null,phase='intro';
  const labels={home:'WHERE YOU LIVE',daytime:'HOW YOU SPEND THE DAY',food:'WHAT YOU EAT',care:'HOW YOU GET CARE',community:'WHO YOU SPEND TIME WITH',question:'WHAT YOU WANT TO UNDERSTAND'};
  function choiceMap(preview=false){
    const choices=preview?data.questions.map((q,i)=>q.options.find(o=>o.id===answers[i])):result.choices;
    const positions=[[22,16.667],[78,16.667],[22,50],[78,50],[22,83.333],[78,83.333]];
    const completed=choices.filter(Boolean).length;
    return `<section class="quiz-choice-map ${preview?'is-building':'is-preview-result'}" aria-labelledby="${preview?'buildingMapTitle':'mainTitle'}">${preview?`<header><span class="eyebrow">TAKING SHAPE</span><h2 id="buildingMapTitle">Your day is coming together.</h2><p>${completed} of 6 pieces chosen.</p></header>`:''}<div class="quiz-choice-map-frame"><svg class="edges" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${positions.map(([x,y],i)=>{const type=window.FutureConnections.byId.get(choices[i]?.node)?.type||'shared';return `<path class="${type==='system'?'system':type==='tech'?'tech':'shared'} ${choices[i]?'active':'is-unbuilt'}" d="M50 50 C50 ${y} ${x} 50 ${x} ${y}"/>`;}).join('')}</svg><div class="quiz-you-node">${U.icon('people')}<strong>You</strong></div>${data.questions.map((q,i)=>{
      const c=choices[i],type=window.FutureConnections.byId.get(c?.node)?.type||'shared';
      const revealed=!preview&&i<2&&c?.world;
      const detail=preview?'':revealed?`<p class="quiz-revealed-answer">${U.esc(c.world)}</p>`:`<div class="quiz-answer-mask" role="note" aria-label="This part of your story is still to come"><div class="blurred-answer-lines" aria-hidden="true" inert>${[96,88,100,91,79,95,67].map(width=>`<span style="width:${width}%"></span>`).join('')}</div><span class="masked-caption" aria-hidden="true">STILL TO COME</span></div>`;
      return `<article class="quiz-choice-node ${type} ${c?'is-built':'is-unbuilt'} ${preview&&index===i?'is-current':''} ${!preview&&!revealed?'is-preview-locked':''}" style="grid-column:${i%2?3:1};grid-row:${Math.floor(i/2)+1}">${U.icon(c?.icon||'network')}<span class="eyebrow">${labels[q.id]}</span><strong>${U.esc(c?.title||'Still to come')}</strong>${detail}</article>`;
    }).join('')}</div></section>`;
  }
  function render(){
    let body='';
    if(phase==='intro')body=`<header class="quiz-intro"><span class="eyebrow">CREATE YOUR DAY IN 2048</span><h1 id="mainTitle" tabindex="-1">Imagine your everyday life.</h1><p>${U.esc(data.intro)}</p><div class="quiz-examples"><span>${U.icon('home')}Where you live</span><span>${U.icon('wearable')}How you get care</span><span>${U.icon('people')}Who you spend time with</span></div><p class="quiz-time">6 choices · Go at your own pace</p><button type="button" data-quiz-begin class="primary-button">BUILD MY DAY</button></header>`;
    else if(phase==='questions'){
      const q=data.questions[index];body=`<div class="quiz-workbench"><div class="quiz-question-panel"><header class="quiz-question-header"><span class="eyebrow">CREATE YOUR DAY IN 2048</span><span class="quiz-progress">${String(index+1).padStart(2,'0')} / 06</span></header><div class="quiz-meter" role="progressbar" aria-label="Choices made" aria-valuemin="0" aria-valuemax="6" aria-valuenow="${answers.filter(Boolean).length}"><i style="width:${answers.filter(Boolean).length/6*100}%"></i></div><h1 id="mainTitle" tabindex="-1">${U.esc(q.title)}</h1><div class="quiz-options">${q.options.map(o=>`<button type="button" data-quiz-answer="${o.id}" aria-pressed="${answers[index]===o.id}"><span class="quiz-option-dot"></span><span><strong>${U.esc(o.title)}</strong><small>${U.esc(o.detail)}</small></span>${U.icon(o.icon)}</button>`).join('')}</div><footer class="quiz-actions"><button type="button" data-quiz-back class="quiet-button">BACK</button>${result?'<button type="button" data-quiz-results class="quiet-button">BACK TO MY PREVIEW</button>':''}<button type="button" data-quiz-next class="primary-button" ${answers[index]?'':'disabled'}>${index===5?'FINISH MY DAY':'NEXT'}</button></footer></div><aside class="quiz-building-visual" aria-label="Preview of your day">${choiceMap(true)}</aside></div>`;
    }else{
      // Two original explanations reward completing the quiz; four stay blurred.
      body=`<header class="quiz-result-header"><div><h1 id="mainTitle" tabindex="-1">Your World in 2048</h1></div><button type="button" data-quiz-edit class="outline-button">EDIT MY CHOICES</button></header>${choiceMap()}<section class="teaser-invitation" aria-labelledby="returnTitle"><h2 id="returnTitle">A new chapter of 2048 is coming soon.</h2><p>See how your day connects in the full experience.</p></section><footer class="teaser-actions"><button type="button" data-quiz-reset class="outline-button">START AGAIN</button></footer>`;
    }
    return `<section class="quiz-page ambient" id="quizView"><div class="quiz-inner ${phase==='result'?'has-results':phase==='questions'?'is-building-day':''}">${body}</div></section>`;
  }
  function layoutConnections(){
    const frame=document.querySelector('#quizView .quiz-choice-map-frame');if(!frame)return;
    if(window.innerWidth<=600&&!frame.closest('.is-building')){frame.querySelector('.quiz-you-node').style.top='43px';return;}
    const rect=frame.getBoundingClientRect(),tiles=[...frame.querySelectorAll('.quiz-choice-node')];if(!rect.width||!rect.height||tiles.length!==6)return;
    const points=tiles.map(tile=>{const r=tile.getBoundingClientRect();return {x:(r.left+r.width/2-rect.left)/rect.width*100,y:(r.top+r.height/2-rect.top)/rect.height*100};});
    const y=(points[2].y+points[3].y)/2;frame.querySelector('.quiz-you-node').style.top=y+'%';
    frame.querySelectorAll('.edges path').forEach((path,i)=>{const p=points[i];path.setAttribute('d',`M50 ${y} C50 ${p.y} ${p.x} ${y} ${p.x} ${p.y}`);});
  }
  function watchLayout(active=true){
    layoutObserver?.disconnect();cancelAnimationFrame(layoutFrame);if(!active)return;
    const frame=document.querySelector('#quizView .quiz-choice-map-frame');if(!frame)return;
    const refresh=()=>{cancelAnimationFrame(layoutFrame);layoutFrame=requestAnimationFrame(layoutConnections);};
    layoutObserver=new ResizeObserver(refresh);layoutObserver.observe(frame);frame.querySelectorAll('.quiz-choice-node').forEach(tile=>layoutObserver.observe(tile));refresh();
  }
  function update(){const root=document.getElementById('quizView');if(!root)return;root.outerHTML=render();watchLayout();document.getElementById('mainView').scrollTop=0;try{sessionStorage.setItem('future2048-day-teaser-v1',JSON.stringify(window.FutureQuiz.state()));}catch{}document.getElementById('mainTitle')?.focus({preventScroll:true});}
  document.addEventListener('click',e=>{const b=e.target.closest('#quizView button');if(!b)return;
    if(b.hasAttribute('data-quiz-begin')){phase='questions';update();}
    else if(b.dataset.quizAnswer){answers[index]=b.dataset.quizAnswer;if(result)result=resolve(answers);const scroll=document.getElementById('mainView').scrollTop;update();document.getElementById('mainView').scrollTop=scroll;document.querySelector(`[data-quiz-answer="${b.dataset.quizAnswer}"]`)?.focus({preventScroll:true});}
    else if(b.hasAttribute('data-quiz-next')&&answers[index]){if(index<5)index++;else{result=resolve(answers);phase='result';}update();}
    else if(b.hasAttribute('data-quiz-back')){if(index>0)index--;else phase='intro';update();}
    else if(b.hasAttribute('data-quiz-reset')){index=0;answers=[];result=null;phase='intro';update();}
    else if(b.hasAttribute('data-quiz-edit')){phase='questions';index=0;update();}
    else if(b.hasAttribute('data-quiz-results')&&result){phase='result';update();}
  });
  function restore(snapshot){
    answers=data.questions.map((q,i)=>q.options.some(o=>o.id===snapshot?.answers?.[i])?snapshot.answers[i]:null);
    index=Math.max(0,Math.min(5,Number.isInteger(snapshot?.index)?snapshot.index:0));result=resolve(answers);
    phase=['intro','questions','result'].includes(snapshot?.phase)?snapshot.phase:'intro';if(phase==='result'&&!result)phase='questions';
  }
  window.FutureQuiz={render,resolve,watchLayout,layoutConnections,restore,start(){phase='questions';update();},reset(){index=0;answers=[];result=null;phase='intro';},context:()=>null,state:()=>({phase,index,answers:[...answers],hasResult:!!result})};
})();


