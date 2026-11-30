(() => {
  const countries = {
    kartrad:{name:"Картрад",column:1,crest:"/assets/images/countries/Герб Картрада вектор.png",background:"/assets/images/countries/backgrounds/kartrad%20capital.png"},
    ansprand:{name:"Анспранд",column:2,crest:"/assets/images/countries/Герб Анспранда.png",background:"/assets/images/countries/backgrounds/ansprand%20capital.png"},
    rupid:{name:"Рупид",column:3,crest:"/assets/images/countries/Герб Рупида.png",background:"/assets/images/countries/backgrounds/rupid%20capital.png"},
    "marmagon-union":{name:"Мармагония",column:4,crest:"/assets/images/countries/Герб Мармагонии вектор.png",background:"/assets/images/countries/backgrounds/marmagon-union%20capital.png"},
    "rodda-kirah":{name:"Родда-Кира",column:5,crest:"/assets/images/countries/Герб Родда-Киры вектор.png",background:"/assets/images/countries/backgrounds/rodda-kirah%20capital.png"}
  };
  const root=document.querySelector(".countries-page");
  if(!root)return;
  const card=root.querySelector("#country-card"),prompt=root.querySelector("#country-prompt");
  const backdrop=root.querySelector("#country-backdrop"),name=root.querySelector("#country-name");
  const motto=root.querySelector("#country-motto"),capital=root.querySelector("#country-capital");
  const population=root.querySelector("#country-population"),crest=root.querySelector("#country-central-crest");
  const panel=root.querySelector("#country-topic-panel"),panelTitle=root.querySelector("#country-topic-title");
  const panelText=root.querySelector("#country-topic-text");
  const choices=[...root.querySelectorAll(".country-choice")],topicButtons=[...root.querySelectorAll("[data-topic]")];
  const topicMemory=new Map();
  let selected=null, sheet=null, switchToken=0;
  const normalize=value=>String(value??"").trim().toLocaleLowerCase("ru-RU").replace(/ё/g,"е");
  function getCell(row,column){
    const address=XLSX.utils.encode_cell({r:row-1,c:column});
    const value=sheet?.[address]?.v;
    return value==null?"":String(value).trim();
  }
  function getTopicText(country,topic){
    const column=countries[country].column;
    for(let row=4;row<=12;row++){
      if(normalize(getCell(row,0))===normalize(topic))return getCell(row,column);
    }
    return "";
  }
  function renderText(value){
    return String(value??"").trim().split(/\n{2,}/).filter(Boolean).map(part=>"<p>"+part.replace(/[&<>"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch])).replace(/\n/g,"<br>")+"</p>").join("");
  }
  function showTopic(topic){
    if(!selected)return;
    topicMemory.set(selected,topic);
    topicButtons.forEach(button=>button.classList.toggle("is-active",button.dataset.topic===topic));
    panelTitle.textContent=topic;
    const text=getTopicText(selected,topic);
    panelText.innerHTML=text?renderText(text):"<p>Текст этого раздела пока не найден в таблице.</p>";
    panel.hidden=false;
    requestAnimationFrame(()=>panel.classList.add("is-visible"));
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
    const wasVisible=!card.hidden;
    if(wasVisible){
      card.classList.add("is-switching");
      await new Promise(resolve=>setTimeout(resolve,220));
      if(token!==switchToken)return;
    }
    selected=id;
    const data=countries[id];
    root.style.setProperty("--country-accent",id==="ansprand"?"#d4b94f":id==="kartrad"?"#65a4a2":id==="marmagon-union"?"#c45b43":id==="rupid"?"#6c8fc4":"#76a66f");
    choices.forEach(button=>{const active=button.dataset.country===id;button.classList.toggle("is-active",active);button.setAttribute("aria-pressed",String(active))});
    prompt.hidden=true;card.hidden=false;
    backdrop.style.backgroundImage='url("'+data.background+'")';
    name.textContent=data.name;crest.src=data.crest;crest.alt="Герб державы "+data.name;
    setFacts(id);
    panel.classList.remove("is-visible");
    panel.hidden=true;
    topicButtons.forEach(button=>button.classList.toggle("is-active",button.dataset.topic===topicMemory.get(id)));
    card.classList.remove("is-switching");
    card.classList.remove("is-entering");
    void card.offsetWidth;
    card.classList.add("is-entering");
    const remembered=topicMemory.get(id);
    if(remembered)showTopic(remembered);
    card.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
  }
  choices.forEach(button=>button.addEventListener("click",()=>selectCountry(button.dataset.country)));
  topicButtons.forEach(button=>button.addEventListener("click",()=>{
    const topic=button.dataset.topic;
    if(topicMemory.get(selected)===topic&&!panel.hidden){
      panel.classList.remove("is-visible");
      setTimeout(()=>{panel.hidden=true;},220);
      topicButtons.forEach(item=>item.classList.remove("is-active"));
      return;
    }
    const token=++switchToken;
    if(!panel.hidden){
      panel.classList.remove("is-visible");
      setTimeout(()=>{if(token===switchToken)showTopic(topic);},220);
    }else showTopic(topic);
  }));
  async function loadWorkbook(){
    if(!window.XLSX)throw new Error("Не загрузился модуль чтения таблицы XLSX.");
    const response=await fetch("/assets/data/countries/countries.xlsx");
    if(!response.ok)throw new Error("Не удалось загрузить таблицу держав из GitHub Pages.");
    const bytes=await response.arrayBuffer();
    const book=XLSX.read(bytes,{type:"array"});
    sheet=book.Sheets[book.SheetNames[0]];
  }
  const workbookPromise=loadWorkbook().catch(error=>{
    console.error("Countries workbook:",error);
    prompt.textContent="Не удалось загрузить сведения о державах. Обновите страницу позже.";
  });
})();