(() => {
  const countries = {
    kartrad:{name:"Картрад",column:1,accent:"#65a4a2",crest:"/assets/images/countries/Герб Картрада вектор.png",background:"/assets/images/countries/backgrounds/kartrad%20capital.png",audio:"/assets/audio/countries/Kartrad%20OST.mp3"},
    ansprand:{name:"Анспранд",column:2,accent:"#d4b94f",crest:"/assets/images/countries/Герб Анспранда.png",background:"/assets/images/countries/backgrounds/ansprand%20capital.png",audio:"/assets/audio/countries/Ansprand%20OST.mp3"},
    rupid:{name:"Рупид",column:3,accent:"#6c8fc4",crest:"/assets/images/countries/Герб Рупида.png",background:"/assets/images/countries/backgrounds/rupid%20capital.png",audio:"/assets/audio/countries/Rupid%20OST.mp3"},
    "marmagon-union":{name:"Мармагония",column:4,accent:"#c45b43",crest:"/assets/images/countries/Герб Мармагонии вектор.png",background:"/assets/images/countries/backgrounds/marmagon-union%20capital.png",audio:"/assets/audio/countries/Marmagon%20Union%20OST.mp3"},
    "rodda-kirah":{name:"Родда-Кира",column:5,accent:"#76a66f",crest:"/assets/images/countries/Герб Родда-Киры вектор.png",background:"/assets/images/countries/backgrounds/rodda-kirah%20capital.png",audio:"/assets/audio/countries/Rodda-Kirah%20OST.mp3"}
  };
  const topicAliases={"Краткая сводка":["Краткая сводка","Краткая справка","Справка"],"Военные силы":["Военные силы","Военное устройство"]};
  const root=document.querySelector(".countries-page");
  if(!root)return;
  const card=root.querySelector("#country-card"),prompt=root.querySelector("#country-prompt");
  const backdrop=root.querySelector("#country-backdrop"),name=root.querySelector("#country-name");
  const motto=root.querySelector("#country-motto"),capital=root.querySelector("#country-capital");
  const population=root.querySelector("#country-population"),crest=root.querySelector("#country-central-crest");
  const panel=root.querySelector("#country-topic-panel"),panelTitle=root.querySelector("#country-topic-title");
  const panelText=root.querySelector("#country-topic-text");
  let selected=null;
  const visibilityStorageKey="tranquil-countries-interface-hidden";
  let interfaceHidden=localStorage.getItem(visibilityStorageKey)==="true";
  const visibilityToggle=root.querySelector("#country-visibility-toggle");
  function updateInterfaceVisibility(){
    card.classList.toggle("is-interface-hidden",interfaceHidden);
    if(visibilityToggle){
      visibilityToggle.innerHTML='<i data-lucide="'+(interfaceHidden?"eye":"eye-off")+'" aria-hidden="true"></i>';
      visibilityToggle.setAttribute("aria-label",interfaceHidden?"Показать интерфейс державы":"Скрыть интерфейс державы");
      visibilityToggle.title=interfaceHidden?"Показать интерфейс державы":"Скрыть интерфейс державы";
      if(window.lucide)window.lucide.createIcons();
    }
    try{localStorage.setItem(visibilityStorageKey,String(interfaceHidden))}catch(error){console.warn("Не удалось сохранить состояние интерфейса:",error)}
  }
  visibilityToggle?.addEventListener("click",()=>{
    interfaceHidden=!interfaceHidden;
    updateInterfaceVisibility();
  });
  const volumeControl=root.querySelector("#country-volume");
  const volumeToggle=root.querySelector("#country-volume-toggle");
  const countryAudio=new Audio();
  countryAudio.loop=true;
  countryAudio.preload="none";
  const volumeStorageKey="tranquil-countries-volume";
  const storedVolume=localStorage.getItem(volumeStorageKey);
  let savedVolume=storedVolume===null?20:Number(storedVolume);
  if(!Number.isFinite(savedVolume)||savedVolume<0||savedVolume>100)savedVolume=20;
  function setVolume(value){
    const volume=Math.max(0,Math.min(100,Number(value)||0));
    savedVolume=volume;
    countryAudio.volume=volume/100;
    countryAudio.muted=volume===0;
    if(volumeControl){volumeControl.value=String(volume);volumeControl.setAttribute("aria-valuetext",volume+"%")}
    if(volumeToggle){
      const muted=volume===0;
      volumeToggle.setAttribute("aria-label",muted?"Включить музыку на громкости 20%":"Выключить музыку");
      volumeToggle.title=muted?"Включить музыку на громкости 20%":"Выключить музыку";
      volumeToggle.innerHTML='<i data-lucide="'+(muted?"volume-x":"volume-2")+'" aria-hidden="true"></i>';
      if(window.lucide)window.lucide.createIcons();
    }
    try{localStorage.setItem(volumeStorageKey,String(volume))}catch(error){console.warn("Не удалось сохранить громкость:",error)}
    if(selected&&countryAudio.src){
      if(volume===0)countryAudio.pause();
      else if(countryAudio.paused)countryAudio.play().catch(error=>console.warn("Не удалось запустить саундтрек державы:",error));
    }
  }
  setVolume(savedVolume);
  volumeControl?.addEventListener("input",()=>setVolume(volumeControl.value));
  volumeToggle?.addEventListener("click",()=>setVolume(savedVolume===0?20:0));
  function playCountryTrack(id){
    const track=countries[id]?.audio;
    if(!track)return;
    const nextUrl=new URL(track,window.location.origin).href;
    if(countryAudio.src!==nextUrl){countryAudio.pause();countryAudio.src=track;countryAudio.currentTime=0}
    countryAudio.volume=savedVolume=Number(volumeControl?.value??savedVolume)/100;
    countryAudio.muted=savedVolume===0;
    if(savedVolume>0)countryAudio.play().catch(error=>console.warn("Не удалось запустить саундтрек державы:",error));
    else countryAudio.pause();
  }
  const choices=[...root.querySelectorAll(".country-choice")],topicButtons=[...root.querySelectorAll("[data-topic]")];
  let lastTopic=null,sheet=null,switchToken=0;
  const normalize=value=>String(value??"").trim().toLocaleLowerCase("ru-RU").replace(/ё/g,"е");
  function getCell(row,column){
    const address=XLSX.utils.encode_cell({r:row-1,c:column});
    const value=sheet?.[address]?.v;
    return value==null?"":String(value).trim();
  }
  function getTopicText(country,topic){
    const column=countries[country].column;
    const aliases=topicAliases[topic]||[topic];
    for(let row=4;row<=12;row++){
      if(aliases.some(alias=>normalize(getCell(row,0))===normalize(alias)))return getCell(row,column);
    }
    return "";
  }
  function renderText(value){
    return String(value??"").trim().split(/\n{2,}/).filter(Boolean).map(part=>"<p>"+part.replace(/[&<>"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch])).replace(/\n/g,"<br>")+"</p>").join("");
  }
  function updateConnector(){
    const old=card.querySelector(".country-connector");if(old)old.remove();
    const active=topicButtons.find(button=>button.classList.contains("is-active"));
    if(!active||panel.hidden||!panel.classList.contains("is-visible"))return;
    const cardRect=card.getBoundingClientRect(),a=active.getBoundingClientRect(),p=panel.getBoundingClientRect();
    const acx=a.left+a.width/2-cardRect.left,acy=a.top+a.height/2-cardRect.top;
    const pcx=p.left+p.width/2-cardRect.left,pcy=p.top+p.height/2-cardRect.top;
    const dx=pcx-acx,dy=pcy-acy;
    const length=Math.hypot(dx,dy)||1;
    const ux=dx/length,uy=dy/length;
    const edgeDistance=(width,height)=>{
      const tx=Math.abs(ux)>1e-6?(width/2)/Math.abs(ux):Infinity;
      const ty=Math.abs(uy)>1e-6?(height/2)/Math.abs(uy):Infinity;
      return Math.min(tx,ty);
    };
    const start=edgeDistance(a.width,a.height);
    const end=edgeDistance(p.width,p.height);
    const x1=acx+ux*start,y1=acy+uy*start;
    const x2=pcx-ux*end,y2=pcy-uy*end;
    const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("class","country-connector");svg.setAttribute("viewBox","0 0 "+card.clientWidth+" "+card.clientHeight);
    svg.setAttribute("preserveAspectRatio","none");
    const line=document.createElementNS("http://www.w3.org/2000/svg","polyline");
    line.setAttribute("points",x1+","+y1+" "+elbowX+","+elbowY+" "+x2+","+y2);
    line.setAttribute("fill","none");line.setAttribute("stroke",countries[selected].accent);
    line.setAttribute("stroke-width","2.2");line.setAttribute("stroke-linecap","round");line.setAttribute("stroke-linejoin","round");
    svg.appendChild(line);card.insertBefore(svg,panel);
  }
  function revealBackdrop(id){
    backdrop.style.backgroundImage='url("'+countries[id].background+'")';
    const mosaic=card.querySelector(".country-mosaic");
    if(mosaic)mosaic.remove();
  }
  function showTopic(topic){
    if(!selected)return;
    lastTopic=topic;
    topicButtons.forEach(button=>button.classList.toggle("is-active",button.dataset.topic===topic));
    panelTitle.textContent=topic;
    const text=getTopicText(selected,topic);
    panelText.innerHTML=text?renderText(text):"<p>Текст этого раздела пока не найден в таблице.</p>";
    panel.hidden=false;
    requestAnimationFrame(()=>{panel.classList.add("is-visible");requestAnimationFrame(updateConnector)});
  }
  function setFacts(id){
    const column=countries[id].column;
    motto.textContent=getCell(2,column);
    const facts=getCell(3,column);
    const capitalMatch=facts.match(/Столица\s*:\s*([^·\n]+)/i);
    const populationMatch=facts.match(/Население\s*:\s*([^·\n]+)/i);
    capital.textContent=capitalMatch?("Столица: "+capitalMatch[1].trim()):"";
    population.textContent=populationMatch?("Население: "+populationMatch[1].trim()):facts;
  }
  async function selectCountry(id){
    if(!countries[id])return;
    await workbookPromise;
    const token=++switchToken;
    if(!card.hidden){
      card.classList.add("is-switching");
      await new Promise(resolve=>setTimeout(resolve,220));
      if(token!==switchToken)return;
    }
    selected=id;
    playCountryTrack(id);
    root.style.setProperty("--country-accent",countries[id].accent);
    choices.forEach(button=>{const active=button.dataset.country===id;button.classList.toggle("is-active",active);button.setAttribute("aria-pressed",String(active))});
    prompt.hidden=true;card.hidden=false;
    updateInterfaceVisibility();
    revealBackdrop(id);
    name.textContent=countries[id].name;crest.src=countries[id].crest;crest.alt="Герб державы "+countries[id].name;
    setFacts(id);
    const old=card.querySelector(".country-connector");if(old)old.remove();
    panel.classList.remove("is-visible");panel.hidden=true;
    topicButtons.forEach(button=>button.classList.remove("is-active"));
    card.classList.remove("is-switching","is-entering");void card.offsetWidth;card.classList.add("is-entering");
    if(lastTopic)showTopic(lastTopic);
  }
  choices.forEach(button=>button.addEventListener("click",()=>selectCountry(button.dataset.country)));
  topicButtons.forEach(button=>button.addEventListener("click",()=>{
    const topic=button.dataset.topic;
    if(lastTopic===topic&&!panel.hidden){
      lastTopic=null;panel.classList.remove("is-visible");
      const connector=card.querySelector(".country-connector");if(connector)connector.remove();
      setTimeout(()=>{panel.hidden=true;},220);
      topicButtons.forEach(item=>item.classList.remove("is-active"));return;
    }
    const token=++switchToken;
    if(!panel.hidden){
      panel.classList.remove("is-visible");
      const connector=card.querySelector(".country-connector");if(connector)connector.remove();
      setTimeout(()=>{if(token===switchToken)showTopic(topic);},220);
    }else showTopic(topic);
  }));
  window.addEventListener("resize",()=>requestAnimationFrame(updateConnector));
  async function loadWorkbook(){
    if(!window.XLSX)throw new Error("Не загрузился модуль чтения таблицы XLSX.");
    const response=await fetch("/assets/data/countries/countries.xlsx");
    if(!response.ok)throw new Error("Не удалось загрузить таблицу держав из GitHub Pages.");
    const bytes=await response.arrayBuffer();const book=XLSX.read(bytes,{type:"array"});
    sheet=book.Sheets[book.SheetNames[0]];
  }
  const workbookPromise=loadWorkbook().catch(error=>{console.error("Countries workbook:",error);prompt.textContent="Не удалось загрузить сведения о державах. Обновите страницу позже."});
})();