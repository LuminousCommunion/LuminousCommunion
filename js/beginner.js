(function(){
"use strict";
const DATA_URL="js/beginner-questions.json?v=20261229-expanded";
const API_URL="https://luminous-communion-bot.metunanews.workers.dev/api/question";
const el=id=>document.getElementById(id);
const coreQuestions=[
 {id:"core-2",themeLabel:"みんなの幸せ",question:"どうすれば、関係する人みんなが悲しい思いをせず、幸せに過ごせたと思いますか？",choices:["お互いの気持ちを大切にする","困ったときに相談できるようにする","周りの人が早く気づいて助ける","社会のルールや仕組みを見直す"]},
 {id:"core-3",themeLabel:"あなたの考える幸せ",question:"あなたが考える、みんなが幸せな状態とはどんなものですか？",choices:["安心して毎日を過ごせること","自分らしく自由に生きられること","人とのつながりを感じられること","誰もが大切にされること"]}
];
let data=null,current=null,selected="",used=new Set(),activeSet=null,requestedSet="",articleTitle="",articleUrl="";
let coreAnswers=[],coreIndex=0,coreComplete=false,optionalMode=false;
function getArticleContext(){
 const p=new URLSearchParams(location.search);
 articleTitle=(p.get("articleTitle")||p.get("title")||"").trim().slice(0,180);
 articleUrl=(p.get("articleUrl")||p.get("url")||"").trim();
 if(articleUrl){try{const u=new URL(articleUrl);if(!["http:","https:"].includes(u.protocol))articleUrl="";else articleUrl=u.href;}catch{articleUrl="";}}
 const panel=el("article-context");
 if(articleTitle){panel.hidden=false;el("article-title").textContent=articleTitle;}
 else {panel.hidden=true;}
}
function titleForMatching(){return articleTitle.toLowerCase();}
function chooseSet(){
 if(requestedSet){const exact=data.questionSets.find(s=>s.id===requestedSet);if(exact)return exact;}
 const title=titleForMatching();
 const ranked=data.questionSets.filter(s=>s.id!=="general-news").map(s=>({set:s,score:s.match.reduce((n,k)=>n+(title.includes(k.toLowerCase())?1:0),0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
 return ranked[0]?.set||data.questionSets.find(s=>s.id==="general-news")||data.questionSets[0];
}
function answerText(){
 const free=el("free-answer").value.trim();
 return [selected,free].filter(Boolean).join("／").slice(0,300);
}
function setQuestion(q,setLabel,isCore){
 current=q;selected="";
 el("question-theme").textContent=q.themeLabel||data.themes.find(t=>t.id===q.theme)?.name||setLabel;
 el("question-text").textContent=q.question;
 el("question-count").textContent=isCore?("必須の質問 "+(coreIndex+1)+" / 3"):(coreComplete?"追加の質問・何度でも回答できます":"必須の質問");
 const list=el("choice-list");list.replaceChildren();
 q.choices.forEach(choice=>{
  const label=document.createElement("label");label.className="choice-option";
  const radio=document.createElement("input");radio.type="radio";radio.name="beginner-choice";radio.value=choice;
  radio.addEventListener("change",()=>{selected=choice;list.querySelectorAll(".choice-option").forEach(n=>n.classList.remove("is-selected"));label.classList.add("is-selected");updateSubmit();});
  const span=document.createElement("span");span.textContent=choice;label.append(radio,span);list.append(label);
 });
 el("free-answer").value="";
 el("form-status").textContent="";
 el("welcome-panel").hidden=true;
 el("submit-answer").textContent=isCore?(coreIndex===2?"3問の回答を送る":"次の質問へ"):"この回答を届ける";
 el("next-question").hidden=!coreComplete;
 updateSubmit();
}
function showCoreQuestion(){
 if(coreIndex===0){activeSet=chooseSet();const q=activeSet.questions[0];setQuestion({...q,themeLabel:"記事に関連した質問"},activeSet.label,true);}
 else setQuestion(coreQuestions[coreIndex-1],activeSet.label,true);
}
function pickOptionalQuestion(){
 optionalMode=true;
 activeSet=activeSet||chooseSet();
 const pool=activeSet.questions.filter((q,i)=>i>0&&!used.has(q.id));
 if(!pool.length){used.clear();activeSet.questions.slice(1).forEach(q=>used.add(q.id));}
 const available=activeSet.questions.filter((q,i)=>i>0&&!used.has(q.id));
 const choices=available.length?available:activeSet.questions.filter((q,i)=>i>0);
 if(!choices.length){el("form-status").textContent="このテーマの追加質問は準備中です。別のテーマを選んでください。";return;}
 current=choices[Math.floor(Math.random()*choices.length)];used.add(current.id);
 setQuestion(current,activeSet.label,false);
}
function updateSubmit(){
 const hasAnswer=!!(selected||el("free-answer").value.trim());
 const needsConsent=coreComplete||coreIndex===2;
 el("submit-answer").disabled=!hasAnswer||(needsConsent&&!el("share-consent").checked);
}
async function postAnswer(question,theme,selectedAnswer,freeText){
 const response=await fetch(API_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question,theme,selected:selectedAnswer,freeText})});
 const result=await response.json().catch(()=>({}));
 if(!response.ok||!result.ok)throw new Error(result.message||"送信できませんでした。");
 return result;
}
async function submit(){
 const answer=answerText();if(!answer)return;
 if(coreComplete&&!el("share-consent").checked){el("form-status").textContent="Discordで回答を共有することに同意してください。";return;}
 if(!coreComplete){
  if(coreIndex===2&&!el("share-consent").checked){el("form-status").textContent="Discordで回答を共有することに同意してください。";return;}
  coreAnswers.push({question:current.question,answer});
  if(coreIndex<2){
   coreIndex++;showCoreQuestion();el("question-area").scrollIntoView({behavior:"smooth",block:"start"});return;
  }
  const btn=el("submit-answer");btn.disabled=true;btn.textContent="3つの回答を送信しています…";
  const theme=(articleTitle?activeSet.label+"／"+articleTitle:activeSet.label).slice(0,100);
  const combined=coreAnswers.map((a,i)=>(i+1)+". "+a.answer).join("\n").slice(0,1150);
  try{
   const result=await postAnswer("記事について・みんなの幸せ・あなたの考える幸せ（3問）",theme,"",combined);
   coreComplete=true;el("welcome-message").textContent=data.welcomeMessages[Math.floor(Math.random()*data.welcomeMessages.length)];
   el("thread-link").href=result.threadUrl||"https://discord.gg/euntJc2Sx";
   el("welcome-panel").hidden=false;el("form-status").textContent="3つの回答をDiscordに届けました。";
   el("next-question").hidden=false;el("next-question").textContent="追加の質問に答える ↻";
   el("welcome-panel").scrollIntoView({behavior:"smooth",block:"center"});
   el("share-consent").checked=false;el("free-answer").value="";selected="";
  }catch(error){coreAnswers.pop();el("form-status").textContent=error.message||"通信に失敗しました。時間をおいて再度お試しください。";}
  finally{btn.textContent="3問の回答を送る";updateSubmit();}
  return;
 }
 const btn=el("submit-answer");btn.disabled=true;btn.textContent="送信しています…";el("form-status").textContent="Discordへ回答を届けています。";
 try{
  const theme=activeSet.label.slice(0,60);
  const result=await postAnswer(current.question,theme,selected,el("free-answer").value.trim());
  el("welcome-message").textContent=data.welcomeMessages[Math.floor(Math.random()*data.welcomeMessages.length)];
  el("thread-link").href=result.threadUrl||"https://discord.gg/euntJc2Sx";
  el("welcome-panel").hidden=false;el("form-status").textContent="回答をDiscordに届けました。";
  el("welcome-panel").scrollIntoView({behavior:"smooth",block:"center"});
  el("share-consent").checked=false;el("free-answer").value="";selected="";
 }catch(error){el("form-status").textContent=error.message||"通信に失敗しました。時間をおいて再度お試しください。";}
 finally{btn.textContent="この回答を届ける";updateSubmit();}
}
function renderTopicPicker(){
 const grid=el("topic-pick-grid");
 const options=[
  {id:"school-authority",label:"教師と生徒・学校",desc:"先生、部活動、学校での問題"},
  {id:"voyeurism",label:"盗撮・無断撮影",desc:"プライバシー、撮影、同意"},
  {id:"sexual-violence",label:"性犯罪・性暴力",desc:"性的な欲求、同意、被害防止"},
  {id:"crime-accountability",label:"逮捕・裁判・事件",desc:"責任、処分、再発防止"},
  {id:"human-nature",label:"人間の欲求・社会のルール",desc:"自由、本能、文化、決まり"},
  {id:"general-news",label:"その他のニュース",desc:"いろいろな事件や社会の話題"},
  {id:"beginner-intro",label:"特に決まっていない",desc:"初めての人向けの質問から始める"}
 ];
 options.forEach(option=>{
  const button=document.createElement("button");button.type="button";button.className="topic-pick-option";
  const title=document.createElement("strong");title.textContent=option.label;
  const desc=document.createElement("span");desc.textContent=option.desc;
  button.append(title,desc);
  button.addEventListener("click",()=>{
   requestedSet=option.id;activeSet=data.questionSets.find(s=>s.id===option.id)||chooseSet();
   coreIndex=0;coreAnswers=[];coreComplete=false;optionalMode=false;used.clear();
   grid.querySelectorAll("button").forEach(b=>b.classList.remove("is-selected"));button.classList.add("is-selected");
   showCoreQuestion();el("question-area").scrollIntoView({behavior:"smooth",block:"start"});
  });
  grid.append(button);
 });
}
function renderThemes(){
 const grid=el("theme-grid");
 data.themes.forEach(theme=>{
  const card=document.createElement("button");card.type="button";card.className="theme-card";
  const strong=document.createElement("strong");strong.textContent=theme.name;
  const desc=document.createElement("span");desc.textContent=theme.desc;
  const more=document.createElement("em");more.textContent="このテーマの質問に進む →";
  card.append(strong,desc,more);
  card.addEventListener("click",()=>{
   const set=data.questionSets.find(s=>s.questions.some(q=>q.theme===theme.id));if(!set)return;
   if(!coreComplete&&coreAnswers.length){el("form-status").textContent="まずは最初の3問に答えてから、追加のテーマを選べます。";return;}
   requestedSet=set.id;activeSet=set;used.clear();
   if(!coreComplete){coreIndex=0;showCoreQuestion();}
   else pickOptionalQuestion();
   el("question-area").scrollIntoView({behavior:"smooth",block:"start"});
  });
  grid.append(card);
 });
}
async function init(){
 try{
  getArticleContext();
  const response=await fetch(DATA_URL,{cache:"no-cache"});if(!response.ok)throw new Error("質問データを読み込めませんでした。");
  data=await response.json();if(!data.questionSets?.length)throw new Error("質問が登録されていません。");
  renderTopicPicker();renderThemes();activeSet=chooseSet();showCoreQuestion();
  el("next-question").addEventListener("click",()=>{pickOptionalQuestion();el("question-area").scrollIntoView({behavior:"smooth",block:"start"});});
  el("continue-question").addEventListener("click",()=>{pickOptionalQuestion();el("question-area").scrollIntoView({behavior:"smooth"});});
  el("free-answer").addEventListener("input",updateSubmit);
  el("share-consent").addEventListener("change",updateSubmit);
  el("submit-answer").addEventListener("click",submit);
 }catch(error){console.error("Beginner page initialization failed:",error);el("question-theme").textContent="読み込みエラー";el("question-text").textContent="質問を読み込めませんでした。通信状態を確認して、ページを再読み込みしてください。";el("form-status").textContent="解決しない場合は、少し時間をおいて再度お試しください。";}
}
document.addEventListener("DOMContentLoaded",init);
})();