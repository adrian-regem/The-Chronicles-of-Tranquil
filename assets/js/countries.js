(() => {
  const countries = {
    kartrad:{name:"Картрад",crest:"/assets/images/countries/Герб Картрада вектор.png",background:"/assets/images/countries/backgrounds/kartrad%20capital.png"},
    ansprand:{name:"Анспранд",crest:"/assets/images/countries/Герб Анспранда.png",background:"/assets/images/countries/backgrounds/ansprand%20capital.png"},
    "marmagon-union":{name:"Мармагония",crest:"/assets/images/countries/Герб Мармагонии вектор.png",background:"/assets/images/countries/backgrounds/marmagon-union%20capital.png"},
    rupid:{name:"Рупид",crest:"/assets/images/countries/Герб Рупида.png",background:"/assets/images/countries/backgrounds/rupid%20capital.png"},
    "rodda-kirah":{name:"Родда-Кира",crest:"/assets/images/countries/Герб Родда-Киры вектор.png",background:"/assets/images/countries/backgrounds/rodda-kirah%20capital.png"}
  };
  const topicAliases = new Map([
    ["краткая справка","Краткая справка"],["справка","Краткая справка"],
    ["история","История"],["государственное устройство","Государственное устройство"],
    ["общество","Общество"],["религия и культура","Религия и культура"],
    ["география и природа","География и природа"],["экономика","Экономика"],
    ["военное устройство","Военное устройство"],["международные отношения","Международные отношения"]
  ]);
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
  let selected=null,records=[],workbookReady=false;
  const normalize=value=>String(value??"").trim().toLocaleLowerCase("ru-RU").replace(/ё/g,"е").replace(/[\s_]+/g," ").replace(/[.:]/g,"");
  const cell=(row,keys)=>{for(const key of keys){const found=Object.keys(row).find(k=>normalize(k)===normalize(key));if(found&&row[found]!=null&&String(row[found]).trim())return String(row[found]).trim()}return ""};
  function renderText(value){
    const text=String(value??"").trim();
    if(!text)return "";
    return text.split(/\n{2,}/).map(part=>"<p>"+part.replace(/[&<>"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch])).replace(/\n/g,"<br>")+"</p>").join("");
  }
  function recordFor(country,topic){
    const c=normalize(country),t=normalize(topic);
    return records.find(row=>{
      const countryValue=cell(row,["Держава","Страна","Государство","Название державы","Название страны","Country"]);
      const topicValue=cell(row,["Раздел","Тема","Категория","Направление","Topic","Section"]);
      return normalize(countryValue)===c&&normalize(topicValue)===t;
    });
  }
  function getCountryValue(id,keys){const row=records.find(item=>normalize(cell(item,["Держава","Страна","Государство","Название державы","Название страны","Country"]))===normalize(countries[id].name));return row?cell(row,keys):""}
  function setTopic(topic){
    if(!selected)return;
    topicMemory.set(selected,topic);
    topicButtons.forEach(button=>button.classList.toggle("is-active",button.dataset.topic===topic));
    const country=countries[selected];
    const row=recordFor(country.name,topic);
    panelTitle.textContent=topic;
    const text=row?cell(row,["Текст","Описание","Содержание","Материал","Текст раздела","Content","Description"]):"";
    panelText.innerHTML=text?renderText(text):"<p>Текст этого раздела пока не найден в таблице.</p>";
    panel.hidden=false;
  }
  function selectCountry(id){
    if(!countries[id])return;
    selected=id;
    const data=countries[id];
    root.style.setProperty("--country-accent",id==="ansprand"?"#d4b94f":id==="kartrad"?"#65a4a2":id==="marmagon-union"?"#c45b43":id==="rup id"?"#6c8fc4":"#76a66f");
    choices.forEach(button=>{const active=button.dataset.country===id;button.classList.toggle("is-active",active);button.setAttribute("aria-pressed",String(active))});
    prompt.hidden=true;card.hidden=false;
    backdrop.style.backgroundImage='url("'+data.background+'")';
    name.textContent=data.name;crest.src=data.crest;crest.alt="Герб державы "+data.name;
    motto.textContent=getCountryValue(id,["Девиз","Девиз державы","Лозунг","Motto"]);
    capital.textContent=getCountryValue(id,["Столица","Capital"]);
    population.textContent=getCountryValue(id,["Население","Численность населения","Population"]);
    const previous=topicMemory.get(id);
    if(previous)setTopic(previous);else{panel.hidden=true;topicButtons.forEach(button=>button.classList.remove("is-active"))}
    card.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
  }
  choices.forEach(button=>button.addEventListener("click",()=>selectCountry(button.dataset.country)));
  topicButtons.forEach(button=>button.addEventListener("click",()=>{
    const next=button.dataset.topic;
    if(topicMemory.get(selected)===next&& !panel.hidden){panel.hidden=true;topicMemory.delete(selected);topicButtons.forEach(item=>item.classList.remove("is-active"));return}
    panel.hidden=true;
    topicButtons.forEach(item=>item.classList.remove("is-active"));
    window.setTimeout(()=>setTopic(next),120);
  }));
  async function loadWorkbook(){
    try{
      if(!window.XLSX)throw new Error("Не загрузился модуль чтения таблицы.");
      const response=await fetch("/assets/data/countries/countries.xlsx");
      if(!response.ok)throw new Error("Не удалось загрузить таблицу держав.");
      const bytes=await response.arrayBuffer();
      const book=XLSX.read(bytes,{type:"array"});
      const sheet=book.Sheets[book.SheetNames[0]];
      records=XLSX.utils.sheet_to_json(sheet,{defval:""});
      workbookReady=true;
    }catch(error){console.error("Countries workbook:",error)}
  }
  loadWorkbook();
})();