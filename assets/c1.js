(() => {
const video=document.querySelector('#video')
const paths={
 area:'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5M9 9h6v6H9Z',
 list:'M8 6h13M8 12h13M8 18h13M3 6h.6M3 12h.6M3 18h.6',
 expand:'M14 4h6v6M20 4l-6 6M4 14v6h6M4 20l6-6',
 gear:'M10 2h4l.7 2.5 2 .9 2.4-1.1 2.4 3.5-1.8 2v3.8l1.8 2-2.4 3.6-2.5-1-2 .9L14 22h-4l-.7-2.8-2-.9-2.5 1-2.4-3.6 1.8-2v-3.8l-1.8-2 2.4-3.5 2.5 1.1 2-.9Z',
 play:'M7 4l12 8-12 8Z',pause:'M9 7v10M15 7v10',contrast:'M12 3a9 9 0 1 0 0 18Z'}
function icon(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+(k==='gear'||k==='contrast'?'<circle cx="12" cy="12" r="'+(k==='gear'?3.6:9)+'"/>':'')+'<path d="'+paths[k]+'" fill="'+(['play','contrast'].includes(k)?'currentColor':'none')+'"/></svg>'}

paths.up='M12 19V5m-6 6 6-6 6 6'
video.querySelector('.stage').removeAttribute('aria-live')
const followups=[
 [['Можно на примере?','Семья откладывает покупку машины из-за дорогого кредита. Если так поступают многие, продавцам сложнее повышать цены.'],['Почему цены не падают?','Замедление инфляции означает, что цены растут медленнее. Сами цены при этом могут продолжать расти.']],
 [['Как измерим результат?','Сравним среднее время обработки заявки до и после пилота. Отдельно проверим, не стало ли больше ошибок.'],['Когда подведём итоги?','Предлагаю через две недели сравнить результаты и вместе решить, стоит ли расширять пилот.']],
 [['А если ищем по городу?','Если в Казани живёт малая доля клиентов, индекс по city может ускорить выборку. Проверим план запроса через EXPLAIN.'],['Почему запись медленнее?','При добавлении строки база обновляет и таблицу, и индекс. Чем больше индексов, тем больше работы при записи.']]
]
video.querySelectorAll('.overlay').forEach((w,i)=>{
 const answer=w.querySelector('.reply strong'),q=document.createElement('p')
 q.className='spoken'
 q.textContent=w.querySelector('.reply p').textContent
 w.before(q)
 const pairs=[[q.textContent,answer.textContent],...followups[i]]
 const live=document.createElement('div')
 live.className='demo-live'
 live.innerHTML='<button class="c1-input ask"><span></span><i>'+icon('up')+'</i></button><div class="c1-bar"><span class="area">'+icon('area')+'Область экрана</span><time aria-live="off" title="Время на сайте">0:00</time><div class="c1-icons"><button title="Сменить контраст" aria-label="Сменить контраст">'+icon('contrast')+'</button><button title="Вопросы и ответы" aria-label="Вопросы и ответы">'+icon('list')+'</button><button title="Размер текста" aria-label="Размер текста">'+icon('gear')+'</button></div></div><div class="history" hidden></div>'
 w.append(live)
 const [ask,theme,list,size]=live.querySelectorAll('button'),history=live.querySelector('.history')
 answer.setAttribute('aria-live','polite')
 let n=0
 function show(j){
  n=j
  q.textContent=pairs[n][0]
  answer.textContent=pairs[n][1]
  ask.querySelector('span').textContent=pairs[(n+1)%pairs.length][0]
  history.hidden=true
  list.setAttribute('aria-expanded','false')

  if(!history.children[j]){
   const item=document.createElement('button')
   item.textContent=pairs[j][0]
   item.onclick=()=>{show(j);list.focus()}
   history.append(item)
  }
 }
 ask.onclick=()=>{show((n+1)%pairs.length);w.querySelector('.replay').click()}
 theme.onclick=()=>video.classList.toggle('light')
 size.onclick=()=>video.classList.toggle('bigger')
 list.onclick=()=>{history.hidden=!history.hidden;list.setAttribute('aria-expanded',String(!history.hidden))}
 video.querySelectorAll('[data-scene]')[i].addEventListener('click',()=>{history.replaceChildren();show(0)},{capture:true})
 show(0)

})

video.classList.add('c1')

// Время визита считаем от отметки входа, чтобы фоновые вкладки не отставали.
const clocks=video.querySelectorAll('.c1-bar time')
const start=window.sottoVisitStart || performance.timeOrigin
function tick(){
 const elapsed=Math.max(0,Date.now()-start)
 const seconds=Math.floor(elapsed/1000)
 const value=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
 clocks.forEach(clock=>clock.textContent=value)
 setTimeout(tick,1000-elapsed%1000)
}
tick()
})()
