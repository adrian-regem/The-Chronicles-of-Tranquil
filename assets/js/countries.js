(() => {
  const countries = {
    kartrad:{name:"Картрад",column:1,accent:"#65a4a2",crest:"/assets/images/countries/Герб Картрада вектор.png",background:"/assets/images/countries/backgrounds/kartrad%20capital.png"},
    ansprand:{name:"Анспранд",column:2,accent:"#d4b94f",crest:"/assets/images/countries/Герб Анспранда.png",background:"/assets/images/countries/backgrounds/ansprand%20capital.png"},
    rupid:{name:"Рупид",column:3,accent:"#6c8fc4",crest:"/assets/images/countries/Герб Рупида.png",background:"/assets/images/countries/backgrounds/rupid%20capital.png"},
    "marmagon-union":{name:"Мармагония",column:4,accent:"#c45b43",crest:"/assets/images/countries/Герб Мармагонии вектор.png",background:"/assets/images/countries/backgrounds/marmagon-union%20capital.png"},
    "rodda-kirah":{name:"Родда-Кира",column:5,accent:"#76a66f",crest:"/assets/images/countries/Герб Родда-Киры вектор.png",background:"/assets/images/countries/backgrounds/rodda-kirah%20capital.png"}
  };
  const topicAliases={"Краткая сводка":["Краткая сводка","Краткая справка","Справка"]};
  const root=document.querySelector(".countries-page");
  if(!root)return;
  const card=root.querySelector("#country-card"),prompt=root.querySelector("#country-prompt");
  const backdrop=root.querySelector("#country-backdrop"),name=root.querySelector("#country-name");
  const motto=root.querySelector("#country-motto"),capital=root.querySelector("#country-capital");
  const population=root.querySelector("#country-population"),crest=root.querySelector("#country-central-crest");
  const panel=root.querySelector("#country-topic-panel"),panelTitle=root.querySelector("#country-topic-title");
  const panelText=root.querySelector("#country-topic-text");
  const choices=[...root.querySelectorAll(".country-choice")],topicButtons=[...root.querySelectorAll("[data-topic]")];
  let selected=null,lastTopic=null,sheet=null,switchToken=0;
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
    const sx=a.left+a.width/2-cardRect.left,sy=a.top+a.height/2-cardRect.top;
    const cx=p.left+p.width/2-cardRect.left,cy=p.top+p.height/2-cardRect.top;
    const dx=cx-sx,dy=cy-sy;
    const tx=(p.width/2)/Math.max(Math.abs(dx),1),ty=(p.height/2)/Math.max(Math.abs(dy),1);
    const t=Math.min(tx,ty);
    const ex=cx-dx*t,ey=cy-dy*t;
    const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("class","country-connector");svg.setAttribute("viewBox","0 0 "+card.clientWidth+" "+card.clientHeight);
    svg.setAttribute("preserveAspectRatio","none");
    const line=document.createElementNS("http://www.w3.org/2000/svg","line");
    for(const [key,value] of Object.entries({x1:sx,y1:sy,x2:ex,y2:ey}))line.setAttribute(key,value);
    line.setAttribute("stroke",countries[selected].accent);line.setAttribute("stroke-width","2.2");line.setAttribute("stroke-linecap","round");
    svg.appendChild(line);card.insertBefore(svg,panel);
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
    root.style.setProperty("--country-accent",countries[id].accent);
    choices.forEach(button=>{const active=button.dataset.country===id;button.classList.toggle("is-active",active);button.setAttribute("aria-pressed",String(active))});
    prompt.hidden=true;card.hidden=false;
    backdrop.style.backgroundImage='url("'+countries[id].background+'")';
    name.textContent=countries[id].name;crest.src=countries[id].crest;crest.alt="Герб державы "+countries[id].name;
    setFacts(id);
    const old=card.querySelector(".country-connector");if(old)old.remove();
    panel.classList.remove("is-visible");panel.hidden=true;
    topicButtons.forEach(button=>button.classList.remove("is-active"));
    card.classList.remove("is-switching","is-entering");void card.offsetWidth;card.classList.add("is-entering");
    if(lastTopic)showTopic(lastTopic);
    card.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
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