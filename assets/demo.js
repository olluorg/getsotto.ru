(() => {
  const dialog=document.querySelector('dialog');
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  const scenes=[...document.querySelectorAll('.scene')];
  const buttons=document.querySelectorAll('[data-scene]');
  const tips=document.querySelectorAll('.tips p');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let timers=[];
  function play(scene) {
    timers.forEach(clearTimeout);
    scenes.forEach(s=>{
      s.classList.remove('listening');
      s.querySelector('.cap small').textContent='Ответ готов';
      s.querySelectorAll('.reply *').forEach(el=>el.getAnimations().forEach(a=>a.cancel()));
    });
    if(window.ym) window.ym(window.SOTTO.metrika,'reachGoal','video_play',{scene:scenes.indexOf(scene)});
    if(motion.matches)return;
    const status=scene.querySelector('.cap small');
    status.textContent='Слушаю';
    scene.classList.add('listening');
    scene.querySelector('.reply p').animate([
      {clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}
    ],{duration:1100,easing:'ease-out'});
    scene.querySelector('.reply strong').animate([
      {opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}
    ],{delay:1600,duration:450,fill:'backwards',easing:'ease-out'});
    timers=[
      setTimeout(()=>status.textContent='Обработка',1100),
      setTimeout(()=>{
        status.textContent='Ответ готов';
        scene.classList.remove('listening');
      },1600)
    ];
  }
  const monitor=document.querySelector('.monitor');
  const steps=[...document.querySelectorAll('[data-step]')];
  const sample=monitor.querySelector('.sample');
  const run=monitor.querySelector('.run');
  const signal=monitor.querySelector('.signal');
  for(let i=0;i<104;i++){
    const bar=document.createElement('i');
    const x=i/104;
    const peak=(p,w)=>Math.exp(-(((x-p)/w)**2));
    const height=5+(peak(.21,.09)*56+peak(.45,.065)*90+peak(.73,.14)*68)*(.45+.55*Math.abs(Math.sin(i*17)));
    bar.style.height=height+'%';
    bar.style.animationDelay=(-i*.09)+'s';
    signal.append(bar);
  }
  const status=monitor.querySelector('.monitor-head span');
  let phase=0;
  // Подготовленные примеры. Оценивается реплика человека, а не текст подсказки.
  const examples=[
    {
      role:'Я преподаю макроэкономику первокурсникам. Объясняю связь ключевой ставки и цен на бытовых примерах.',
      avoid:'Не прогнозировать решения ЦБ и не обещать снижение цен.',
      terms:['ключевая ставка','инфляция','спрос'],
      summary:'Связь ставки и спроса объяснена понятно. Во втором ответе не хватило примера с ценами.',
      turns:[
        ['02:14','Кредит становится дороже. Семья откладывает покупку машины, и спрос снижается.','Хорошо','Пример с машиной объясняет решение семьи. Завершите цепочку — при слабом спросе продавцам труднее повышать цены.'],
        ['05:38','Инфляция снижается, когда цены растут медленнее.','Частично','Покажите на одной покупке. Хлеб подорожал со 100 до 110 ₽, а через год до 115,50 ₽. Рост замедлился с 10% до 5%.','Значит, при снижении инфляции цены падают?']
      ]
    },
    {
      role:'Я веду переговоры с руководителем поддержки. Хотим проверить автоматизацию на одной очереди обращений.',
      avoid:'Не обещать скидку или сроки внедрения до оценки команды.',
      terms:['пилот','SLA','время первого ответа'],
      summary:'Цель пилота ясна. Для решения о запуске осталось согласовать критерий успеха.',
      turns:[
        ['01:42','Проверим на одной очереди, чтобы не менять работу всей службы сразу.','Хорошо','Вы сняли опасение за всю службу. Добавьте, как сравните время первого ответа до и после пилота.'],
        ['04:09','В конце посмотрим статистику и решим.','Частично','Предложите критерий. Сравним медианное время первого ответа за две недели при сопоставимой нагрузке.','Как поймём, что пилот удался?']
      ]
    },
    {
      role:'Я бэкенд-разработчик с тремя годами опыта. На пробном интервью с техлидом разбираем запросы PostgreSQL.',
      avoid:'Не придумывать показатели ускорения и не раскрывать данные клиентов.',
      terms:['PostgreSQL','B-tree','EXPLAIN ANALYZE'],
      summary:'Вы объяснили пользу индекса. В ответе о проверке результата не хватило измерений.',
      turns:[
        ['00:47','Когда по полю часто ищут несколько строк из большой таблицы. Но вставки станут дороже.','Хорошо','Вы назвали и выгоду, и цену индекса. Добавьте пример поиска заказа по его номеру.'],
        ['03:16','Проверю, что запрос стал быстрее.','Частично','Назовите инструмент и условия. Сравню планы EXPLAIN ANALYZE на одинаковых данных, время выполнения и число прочитанных страниц.','Как проверить, что индекс помог?']
      ]
    }
  ];
  function node(tag,text,cls){
    const el=document.createElement(tag);
    el.textContent=text;
    if(cls)el.className=cls;
    return el;
  }
  function context(example){
    sample.replaceChildren(node('h3','О себе и о встрече'));
    for(const [label,value] of [['Кто вы и что за встреча',example.role],['Чего не говорить',example.avoid],['Слова, которые прозвучат',example.terms]]){
      const field=node('div','','brief');
      field.append(node('b',label));
      if(Array.isArray(value))value.forEach(term=>field.append(node('span',term)));
      else field.append(node('p',value));
      sample.append(field);
    }
  }
  const records=[
    {minutes:6, cost:'12,40', score:8, topics:['Ставка и спрос','Замедление инфляции'], hint:'Цены могут продолжать расти, но медленнее.',strength:'Объясняете экономический механизм через привычное решение семьи.',next:'Сравните цены на один и тот же товар за два года.'},
    {minutes:5, cost:'10,20', score:7, topics:['Задача пилота','Критерий успеха'], hint:'Согласуйте показатель, период наблюдения и исходное значение.',strength:'Вы объяснили, как ограничить риск для службы поддержки.',next:'Договоритесь о сроке проверки и целевом показателе.'},
    {minutes:4, cost:'9,60', score:7, topics:['Выбор индекса','Проверка эффекта'], hint:'Сравните планы выполнения и время запроса до и после.',strength:'Учитываете влияние индекса и на чтение, и на запись.',next:'Отрепетируйте сравнение планов на конкретном запросе.'}
  ];
  function review(example,question){
    const data=records[examples.indexOf(example)];
    const scene=scenes[examples.indexOf(example)];
    const meta=node('div',data.minutes+' мин · вопросов 2 · ответов 2 (100%) · '+data.cost+' руб.','record-meta');
    const panes=node('div','','panes');
    const feed=node('div','','transcript');
    const report=node('div','','analysis');
    const rows=node('div','','record-scroll');
    rows.tabIndex=0;
    rows.setAttribute('aria-label','Разговор по ролям');
    feed.append(node('h4','Разговор'),rows);
    const groups=example.turns.map(([time,said,grade,tip,q],i)=>{
      const group=node('div','','exchange');
      const [m,s]=time.split(':').map(Number);
      function line(offset,role,text){
        const seconds=m*60+s+offset;
        const stamp=[Math.floor(seconds/60),seconds%60].map(v=>String(v).padStart(2,'0')).join(':');
        group.append(node('small',stamp+'　'+role),node('p',text,role==='подсказка'?'hint':''));
      }
      line(0,'собеседник 1',q||question);
      line(5,'подсказка',i?data.hint:scene.querySelector('.reply strong').textContent);
      line(9,'я',said);
      rows.append(group);
      return group;
    });
    function mark(i){
      const b=node('button','['+example.turns[i][0]+']','stamp');
      b.title='Перейти к реплике';
      b.onclick=()=>{
        groups.forEach((g,j)=>g.classList.toggle('selected',i===j));
        rows.scrollTop=groups[i].offsetTop;
        if(innerWidth<761)feed.scrollIntoView({block:'center'});
      };
      return b;
    }
    const launch=node('button','Разобрать','analyse');
    report.append(node('h4','Разбор'),node('p','Модель прочитает разговор и оценит ваши ответы по каждому вопросу. В этом примере разбор уже подготовлен.'),launch);
    launch.onclick=()=>{
      const body=node('div','','record-scroll');
      body.tabIndex=0;
      body.setAttribute('aria-label','Разбор по вопросам');
      body.append(node('b','Итог'),node('p','Оценка '+data.score+'/10. '+example.summary),node('b','По вопросам'));
      example.turns.forEach(([,said,grade,tip],i)=>{
        const item=node('p','');
        item.append(mark(i),' ',node('b',data.topics[i]),' — '+grade.toLowerCase()+'. '+tip);
        body.append(item);
      });
      const action=node('p',data.next+' ');
      action.append(mark(1));
      body.append(node('b','Сильные стороны'),node('p',data.strength),node('b','Над чем поработать'),action);
      report.replaceChildren(node('h4','Разбор'),body);
      body.focus({preventScroll:true});
    };
    panes.append(feed,report);
    sample.replaceChildren(meta,panes);
  }
  function showStep(index){
    const scene=scenes.find(s=>!s.hidden);
    const example=examples[scenes.indexOf(scene)];
    const question=scene.querySelector('.reply p').textContent;
    phase=index;
    status.textContent=['Пример настройки','Идёт сессия','Пример записи сессии'][index];
    run.textContent=['Начать пример →','Завершить пример →','↺ К настройке'][index];
    monitor.classList.toggle('running',index===1);
    monitor.dataset.phase=index;
    steps.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===index)));
    if(index===0)context(example);
    if(index===1)sample.replaceChildren(node('small','Вопрос'),node('p',question),node('strong',scene.querySelector('.reply strong').textContent));
    if(index===2)review(example,question);
    if(!motion.matches)sample.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],350);
  }
  steps[0].querySelector('span').textContent='Опишите встречу и границы ответа. Добавьте имена и термины, чтобы sotto точнее распознал их на слух.';
  steps[2].querySelector('span').textContent='В разделе «Сессии» откройте запись и нажмите «Разобрать». Модель оценит ваши реплики. Нажмите на время в разборе, чтобы вернуться к вопросу.';
  run.onclick=()=>showStep((phase+1)%3);
  steps.forEach((button,i)=>button.onclick=()=>showStep(i));
  showStep(0);
  const channels=document.querySelectorAll('.channels button');
  const panels=document.querySelectorAll('.channel');
  channels.forEach((button,i)=>button.onclick=()=>{
    channels.forEach((b,j)=>{
      b.setAttribute('aria-pressed',String(i===j));
      panels[j].hidden=i!==j;
    });
    document.querySelector('.phones').dataset.device=i;
  });
  if(!motion.matches&&'IntersectionObserver' in window){
    const reveal=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(!entry.isIntersecting)return;
        entry.target.animate([{opacity:.35,transform:'translateY(18px)'},{opacity:1,transform:'none'}],
          {duration:620,easing:'cubic-bezier(.15,.7,.25,1)'});
        reveal.unobserve(entry.target);
      });
    });
    document.querySelectorAll('.block').forEach(el=>reveal.observe(el));
  }
  scenes.forEach((scene,i)=>{
    buttons[i].onclick=()=>{
      scenes.forEach((other,j)=>{
        other.hidden=tips[j].hidden=i!==j;
        buttons[j].setAttribute('aria-pressed',String(i===j));
      });
      showStep(0); play(scene);
    };
    scene.querySelector('.replay').onclick=()=>play(scene);
    scene.querySelector('.enlarge').onclick=()=>{
      dialog.querySelector('div').replaceChildren(scene.querySelector('.reply').cloneNode(true));
      dialog.showModal();
    };
  });
})();
