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
    const acx=a.left+a.width/2-cardRect.left,acy=a.top+a.height/2-cardRect.top;
    const pcx=p.left+p.width/2-cardRect.left,pcy=p.top+p.height/2-cardRect.top;
    const dx=pcx-acx,dy=pcy-acy;
    let x1,y1,x2,y2,elbowX,elbowY;
    if(Math.abs(dx)>=Math.abs(dy)){
      const toRight=dx>0;
      x1=(toRight?a.right:a.left)-cardRect.left;
      y1=acy;
      x2=(toRight?p.left:p.right)-cardRect.left;
      y2=pcy;
      elbowX=x2;elbowY=y1;
    }else{
      const toBottom=dy>0;
      x1=acx;
      y1=(toBottom?a.bottom:a.top)-cardRect.top;
      x2=pcx;
      y2=(toBottom?p.top:p.bottom)-cardRect.top;
      elbowX=x1;elbowY=y2;
    }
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
    const previous=card.querySelector(".country-mosaic");
    if(previous)previous.remove();
    const mosaic=document.createElement("div");
    mosaic.className="country-mosaic";
    const rows=8,columns=8;
    for(let row=0;row<rows;row++){
      for(let column=0;column<columns;column++){
        const tile=document.createElement("span");
        tile.className="country-mosaic-tile";
        tile.style.backgroundImage='url("'+countries[id].background+'")';
        tile.style.backgroundSize=(columns*100)+"% "+(rows*100)+"%";
        tile.style.backgroundPosition=(column/(columns-1)*100)+"% "+(row/(rows-1)*100)+"%";
        tile.style.animationDelay=(row*65+column*9)+"ms";
        mosaic.appendChild(tile);
      }
    }
    backdrop.style.backgroundImage='url("'+countries[id].background+'")';
    card.appendChild(mosaic);
    mosaic.addEventListener("animationend",()=>mosaic.remove(),{once:true});
    setTimeout(()=>mosaic.remove(),1900);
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