import React, { useEffect, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { report } from './charm.js';

const colors = {
  bg: '#F3EFE9',          
  textMain: '#333333',    
  textMuted: '#665D54',   
  accent: '#5C544D',      
  border: '#E8E4DD'       
};

const scoringMap = {
  3:  { A: 'Warmth', B: 'Freedom', C: 'Power' },
  4:  { A: 'Freedom', B: 'Power', C: 'Warmth' },
  5:  { A: 'Power', B: 'Warmth', C: 'Freedom' },
  6:  { A: 'Freedom', B: 'Power', C: 'Warmth' },
  7:  { A: 'Warmth', B: 'Freedom', C: 'Power' },
  8:  { A: 'Power', B: 'Warmth', C: 'Freedom' },
  9:  { A: 'Power', B: 'Freedom', C: 'Warmth' },
  10: { A: 'Freedom', B: 'Warmth', C: 'Power' },
  11: { A: 'Warmth', B: 'Power', C: 'Freedom' },
  12: { A: 'Warmth', B: 'Power', C: 'Freedom' },
  13: { A: 'Freedom', B: 'Warmth', C: 'Power' },
  14: { A: 'Power', B: 'Freedom', C: 'Warmth' },
  15: { A: 'Power', B: 'Freedom', C: 'Warmth' },
  16: { A: 'Warmth', B: 'Power', C: 'Freedom' },
  17: { A: 'Power', B: 'Warmth', C: 'Freedom' },
  18: { A: 'Power', B: 'Warmth', C: 'Freedom' },
  19: { A: 'Power', B: 'Freedom', C: 'Warmth' }
};

const IMAGE_BASE = `${import.meta.env.BASE_URL}images/`;
const asset = path => globalThis.__WRINES_OFFLINE_ASSETS__?.[path] ?? path;
const questions = [
  { id: 3, type: 'single', text: "當一件事有很多方案，但大家遲遲無法決定時，你最自然會：", options: { A: "先確認每個人最在意什麼，避免有人被忽略", B: "先思考是否還有其他沒被提出的選項", C: "先判斷哪個方案最可行，推動大家做出選擇" } },
  { id: 4, type: 'single', text: "當時間、預算或資源有限，不可能全部兼顧時，你會：", options: { A: "選擇最有彈性、未來還能調整的部分", B: "選擇最能達成目標的部分", C: "選擇對大家影響最大的部分" } },
  { id: 5, type: 'single', text: "同時有好幾件重要的事情需要處理，但你只能先做一件：", options: { A: "先處理影響最大的事情", B: "先處理最需要回應他人的事情", C: "先處理最符合自己目前想投入的事情" } },
  { id: 6, type: 'single', text: "第一次參加一個新的活動，大部分的人你都不認識，你會：", options: { A: "先自然展現自己的樣子，吸引理念相近的人交流", B: "主動帶領大家開始互動，讓現場更快進入狀況", C: "主動認識不同的人，了解彼此、建立連結" } },
  { id: 7, type: 'single', text: "和一個人開始有較多互動後，你認為最容易建立信任的方式是：", options: { A: "持續理解對方、信守承諾，讓對方感受到安心", B: "真誠做自己，不刻意迎合，讓對方認識真正的你", C: "展現自己的能力與判斷，讓對方相信你值得依靠" } },
  { id: 8, type: 'single', text: "如果希望一段重要的關係能夠長久維持，你最重視的是：", options: { A: "彼此都有明確的界線與尊重，遇到問題能坦率溝通", B: "持續關心彼此的感受，願意互相支持與陪伴", C: "彼此都保有自己的空間，不需要勉強改變對方" } },
  { id: 9, type: 'single', text: "第一次接觸一件完全陌生的新事物時，你會：", options: { A: "查詢客觀資訊，了解它的功能、成果或實際價值，再判斷是否值得投入", B: "先自己親自接觸或體驗，再看看還有哪些有趣的可能性", C: "先聽聽別人的使用經驗或心得，再決定是否深入了解" } },
  { id: 10, type: 'single', text: "當你決定開始接觸一個新的領域後：", options: { A: "直接動手嘗試不同的方法，在過程中慢慢找到適合自己的方式", B: "在學習過程中，不斷和他人交流、討論，透過互動加深理解", C: "先整理一套自己的學習步驟，按計畫逐步執行" } },
  { id: 11, type: 'single', text: "每當你願意投入時間探索新的事物時，你最希望最後能：", options: { A: "理解更多不同的人與觀點", B: "找到真正有價值，能實際運用的收穫", C: "發現新的可能性，拓展自己的視野" } },
  { id: 12, type: 'single', text: "當需要自己想出一個新的方法或解決方案時：", options: { A: "先思考使用的人真正需要什麼", B: "先釐清最重要的目標，再開始思考做法", C: "先發想各種不同切入點，再慢慢整理方向" } },
  { id: 13, type: 'single', text: "當一個想法逐漸成形時：", options: { A: "自由組合不同元素，慢慢發展出新的做法", B: "整合不同人的意見，讓成果兼顧各方需求", C: "建立清楚的架構，整合完整方案" } },
  { id: 14, type: 'single', text: "當你完成一個作品、企劃或解決方案時，你通常會在什麼情況下，認為它已經可以告一段落？", options: { A: "當整體架構清楚、邏輯完整時", B: "當它已經完整呈現自己原本的想法時", C: "當它真正符合使用者或他人的需求時" } },
  { id: 15, type: 'single', text: "完成一件自己投入很多心力的事情後，你最傾向用什麼標準判斷它是否成功？", options: { A: "是否達成原本想做到的事", B: "是否發展出創新的事物時", C: "是否真正帶給他人正面的影響" } },
  { id: 16, type: 'single', text: "一件事情完成後，最讓你有成就感的是：", options: { A: "自己的努力對別人有所幫助", B: "嘗試不同以往的方式，也看見了新的可能性", C: "透過努力，真正達成原本設定的目標" } },
  { id: 17, type: 'single', text: "回顧那些你真正重視的成果時，你最容易覺得它們代表你是：", options: { A: "更相信自己是能承擔責任、完成目標的人", B: "更相信自己是能帶給別人正面影響的人", C: "更相信自己是願意忠於自己、走出自己道路的人" } },
  { id: 18, type: 'single', text: "當別人第一次認識你時，你最希望對方先感受到的是：", options: { A: "是一個有影響力、值得重視的人", B: "是一個讓人感到安心、容易親近的人", C: "是一個千變萬化、不容易被定義的人" } },
  { id: 19, type: 'single', text: "如果你發現自己的表達方式，不符合身邊大多數人的期待，你通常會：", options: { A: "如果改變會失去自己的特色，通常不會因為他人的期待而調整", B: "只要能維持自己想傳達的核心訊息，可以調整表達方式", C: "會優先調整表達方式，希望彼此都能自在地交流" } },
  { id: 20, type: 'single', text: "下面哪一種飾品線條最吸引你？", image: `${IMAGE_BASE}20.png`, options: { A: "幾何俐落（直線、結構感、現代感）", B: "圓潤柔和（圓潤、流動感、柔美）", C: "自然不規則（不規則、自然感、自由）" } },
  { id: 21, type: 'single', text: "下面哪一種材質氛圍最符合你的喜好？",image:  `${IMAGE_BASE}21.png`, options: { A: "金屬光澤、質感簡約", B: "珍珠柔和、溫潤優雅", C: "個性有設計感、時尚有型" } },
  { id: 22, type: 'single', text: "你更偏好哪種飾品存在感？", image:  `${IMAGE_BASE}22.png`,options: { A: "小巧細緻、低調優雅", B: "適中平衡、日常百搭", C: "吸睛亮點、風格突出" } },
  { id: 23, type: 'single', text: "如果第一次見面，你希望飾品讓別人留下什麼樣的印象？", image:  `${IMAGE_BASE}23.png`,options: { A: "質感、精緻有型，展現專業與品味", B: "自然、舒服親切，給人溫暖好感", C: "獨特個性、有記憶點，讓人印象深刻" } },
  { id: 24, type: 'single', text: "當兩件飾品都很喜歡，只能選一件時，你通常最容易因為哪個原因做決定？", options: { A: "它的設計最吸引我，看到就很喜歡", B: "它的品質、材質或做工，更讓我放心", C: "它的價格現在買最划算" } },
  { id: 25, type: 'single', text: "你覺得一件飾品「值得買」，通常是因為：", options: { A: "戴很多年仍然會喜歡，不容易退流行", B: "它能表現自己的風格，很有特色", C: "價格和品質都有達到你的標準" } },
  { id: 26, type: 'single', text: "即使很喜歡一件飾品，但最後沒有買，最常是因為：", options: { A: "不知道是不是值得這個價格", B: "不確定自己平常有沒有機會戴", C: "擔心買了之後，很快就不喜歡" } },
  { id: 27, type: 'single', text: "下面哪一種方式，比較符合你購買飾品的習慣？", options: { A: "買得少，但希望每一件都能戴很久", B: "遇到真正喜歡的，就值得收藏", C: "喜歡依照不同穿搭，擁有各種不同款式" } },
  { id: 28, type: 'single', text: "你最常在哪一種情境下佩戴飾品？", options: { A: "每天都會配戴，已經是日常習慣", B: "外出、聚會或重要場合才會特別配戴", C: "依照當天心情或穿搭決定是否佩戴" } },
  { id: 29, type: 'single', text: "當佩戴飾品時，你通常比較喜歡：", options: { A: "固定戴幾件熟悉、最適合自己的飾品", B: "同一套穿搭用同一組飾品", C: "嘗試不同組合，享受搭配的樂趣" } },
];

export default function App() {
  const [appState, setAppState] = useState('home');
  const [userName,setUserName]=useState('');
  const [currentQuestion,setCurrentQuestion]=useState(0);
  const [answers,setAnswers]=useState({});
  const [finalProfile,setFinalProfile]=useState(null);
  const [feedback,setFeedback]=useState('');
  const headingRef=useRef(null);

  useEffect(()=>{
    headingRef.current?.focus({preventScroll:true});
    window.scrollTo(0,0);
  },[appState,currentQuestion]);

  const handleStartIntro=()=>setAppState('intro');
  const handleStartQuiz=()=>{
    setAnswers({}); setCurrentQuestion(0); setFinalProfile(null); setFeedback('');
    setAppState('quiz');
  };
  const next=()=>{
    if (!answers[questions[currentQuestion].id]) return;
    if (currentQuestion<questions.length-1) { setCurrentQuestion(currentQuestion+1); return; }
    if (questions.some(q=>!answers[q.id])) return;
    const scores={Power:0,Warmth:0,Freedom:0};
    for(const [id,options] of Object.entries(scoringMap)) scores[options[answers[id]]]++;
    setFinalProfile(report(scores,answers));
    setAppState('result');
  };
  const goBack=()=> currentQuestion>0 ? setCurrentQuestion(currentQuestion-1) : setAppState('intro');

  if (appState === 'home') {
    return (
      <div className="min-h-screen text-[#333333] font-sans flex flex-col items-center justify-center px-4 py-8 sm:p-6 relative overflow-x-hidden" style={{ backgroundColor: colors.bg }}>
        <div className="max-w-md w-full bg-white p-6 sm:p-8 md:p-12 rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.05)] text-center border" style={{ borderColor: colors.border }}>
          <div className="text-xs tracking-[0.3em] mb-4 uppercase" style={{ color: colors.textMuted }}>Discover Your Essence</div>
          <h1 className="text-3xl font-light mb-8 tracking-[0.2em]" style={{ color: colors.textMain }}>W.RINES</h1>
          <h2 className="text-lg mb-6 font-medium tracking-[0.2em]">魅力探索測驗</h2>
          <div className="w-8 h-[1px] mx-auto mb-8" style={{ backgroundColor: colors.accent }}></div>
          <p className="text-sm leading-loose text-justify mb-12" style={{ color: colors.textMuted }}>
            透過 17 題核心魅力與 10 題飾品偏好，找出你目前偏向的魅力，以及適合你的飾品線條。
          </p>
          <button onClick={handleStartIntro} className="w-full py-4 text-white rounded-none transition-opacity hover:opacity-90 flex items-center justify-center tracking-[0.2em] text-sm" style={{ backgroundColor: colors.accent }}>
            開始探索 <ChevronRight size={16} className="ml-2" />
          </button>
        </div>
      </div>
    );
  }

  if (appState === 'intro') {
    return (
      <div className="min-h-screen text-[#333333] font-sans flex flex-col items-center justify-center px-4 py-8 sm:p-6" style={{ backgroundColor: colors.bg }}>
        <div className="max-w-2xl w-full bg-white p-6 sm:p-8 md:p-14 rounded-2xl shadow-sm border" style={{ borderColor: colors.border }}>
          <h1 className="text-2xl font-medium mb-8 tracking-widest" style={{ color: colors.textMain }}>歡迎你開始這份測驗！</h1>
          <div className="space-y-6 text-sm leading-loose tracking-wide mb-12 text-justify" style={{ color: colors.textMuted }}>
            <p>每個人都有屬於自己的魅力。</p>
            <p>有些人自然展現影響力，有些人擅長建立連結，也有人總能保持獨特與自由。</p>
            <p>這份測驗希望了解面對選擇時，你最自然的思考方式、與他人互動時，最自然的建立關係方式，以及面對未知、創造、成果與自我表達時，最傾向採取的心理策略。</p>
            <p>依照你平常的直覺作答。結果是探索穿搭與選品的線索，不是心理診斷。</p>
            <p className="font-medium text-base mt-8" style={{ color: colors.textMain }}>真正的魅力，不是變成別人眼中的完美。<br/>而是讓獨一無二的自己被看見。</p>
          </div>
          <div className="mb-8 border-t pt-8" style={{ borderColor: colors.border }}>
            <label htmlFor="nickname" className="block text-sm font-medium mb-4 tracking-widest" style={{ color: colors.textMain }}>
              你的暱稱（選填）
            </label>
            <input id="nickname" type="text" maxLength={32} autoComplete="off" className="w-full p-4 border focus:outline-none transition-colors tracking-widest text-sm" style={{ borderColor: colors.border, color: colors.textMain, backgroundColor: '#faf9f7' }} placeholder="可不填" value={userName} onChange={(e) => setUserName(e.target.value)} />
          <p className="text-xs leading-relaxed mt-3" style={{color:colors.textMuted}}>作答與暱稱只在本次頁面中計算及顯示，不會上傳、儲存或加入行銷名單。重新整理頁面會清除答案。</p>
          </div>
          <button onClick={handleStartQuiz} className="w-full py-4 text-white text-sm tracking-[0.2em] transition-opacity hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center" style={{ backgroundColor: colors.accent }}>
            進入測驗 <ChevronRight size={16} className="ml-2" />
          </button>
        </div>
      </div>
    );
  }

  if (appState === 'quiz') {
    const q = questions[currentQuestion];
    
    const progress = ((currentQuestion+1) / questions.length) * 100;
    const selected = answers[q.id];
    const last = currentQuestion === questions.length-1;


    return (
      <div className="min-h-screen font-sans flex flex-col items-center justify-start sm:justify-center px-4 py-6 sm:p-6 overflow-x-hidden" style={{ backgroundColor: colors.bg, color: colors.textMain }}>
        <div className="max-w-xl w-full flex flex-col items-center">
          <div className="text-center mb-10 w-full max-w-md">
            <h1 className="text-xl font-light tracking-[0.2em]">W.RINES</h1>
            <div className="mt-6 w-full h-[2px]" style={{ backgroundColor: colors.border }}>
              <div className="h-[2px] transition-all duration-300" style={{ width: `${progress}%`, backgroundColor: colors.accent }}></div>
            </div>
            <div aria-live="polite" className="text-xs mt-3 tracking-widest" style={{ color: colors.textMuted }}>{currentQuestion + 1} / {questions.length} ・ {q.id<=19?'核心魅力':'飾品偏好'}</div>
          </div>
          <div className="bg-white p-5 sm:p-8 md:p-10 w-full rounded-2xl shadow-sm border mb-8 min-h-[160px] flex flex-col items-center justify-center text-center" style={{ borderColor: colors.border }}>
            <h2 ref={headingRef} tabIndex={-1} id="question" className="text-base leading-loose tracking-[0.1em]" style={{ color: colors.textMain, marginBottom: q.image ? '1.5rem' : '0' }}>{q.text}</h2>
            {q.image && (
              <img src={asset(q.image)} alt="飾品參考圖" className="w-full max-w-lg max-h-[240px] sm:max-h-[340px] md:max-h-[420px] rounded-sm object-contain" onError={(e)=>{e.currentTarget.hidden=true;}} />
            )}
          </div>
          <fieldset key={q.id} className="w-full max-w-md space-y-3" aria-labelledby="question">
            {Object.entries(q.options).map(([key,value])=>(
              <label key={key} className="flex w-full items-center gap-3 p-4 border cursor-pointer focus-within:ring-2 focus-within:ring-[#5C544D] text-sm leading-relaxed" style={{backgroundColor:selected===key?'#F3EFE9':'white',borderColor:selected===key?colors.accent:colors.border}}>
                <input type="radio" name={`q${q.id}`} value={key} checked={selected===key} onChange={()=>setAnswers(prev=>({...prev,[q.id]:key}))} className="accent-[#5C544D] shrink-0"/>
                <span>{value}</span>
              </label>
            ))}
          </fieldset>
          <div className="flex gap-3 w-full max-w-md mt-6">
            <button type="button" onClick={goBack} className="border border-[#5C544D] px-5 py-3 text-sm">{currentQuestion===0?'回到說明':'上一題'}</button>
            <button type="button" disabled={!selected} onClick={next} className="flex-1 px-5 py-3 text-white text-sm disabled:opacity-50" style={{backgroundColor:colors.accent}}>{last?'看我的魅力結果':'下一題'}</button>
          </div>
        </div>
      </div>
    );
  }

  if (appState === 'result' && finalProfile) {
    const totalCore = Object.keys(scoringMap).length;
    const item=finalProfile.product;
    const pW = Math.round((finalProfile.finalScores.Warmth / totalCore) * 100) || 0;
    const pF = Math.round((finalProfile.finalScores.Freedom / totalCore) * 100) || 0;
    const pP = Math.round((finalProfile.finalScores.Power / totalCore) * 100) || 0;

    return (
      <div className="min-h-screen font-sans flex flex-col items-center justify-center py-12 px-4 sm:px-6" style={{ backgroundColor: colors.bg }}>

        
        <div className="max-w-[700px] w-full bg-[#F9F8F6] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.1)] border" style={{ borderColor: colors.border }}>
          
          {/* ==================== PAGE 1 ==================== */}
          <div className="p-6 sm:p-8 md:p-16">
            <div className="text-center mb-16">
              <h1 className="text-3xl font-light tracking-[0.3em] mb-4">W.RINES</h1>
              <h2 ref={headingRef} tabIndex={-1} className="text-xs tracking-[0.4em] uppercase" style={{ color: colors.textMuted }}>我的魅力結果</h2>
              {userName.trim() && <div className="mt-6 text-sm tracking-[0.2em] font-medium border-t inline-block pt-6" style={{ borderColor: colors.border }}>
                <span style={{ color: colors.textMuted }}>FOR</span> <span className="uppercase ml-2">{userName.trim()}</span>
              </div>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16">
              <div>
                <h3 className="text-[10px] font-medium tracking-[0.2em] mb-6 uppercase border-t pt-4" style={{ color: colors.textMuted, borderColor: colors.border }}>NAME STORY<br/>名稱解讀</h3>
                <div className="mb-6">
                  <div className="text-[10px] tracking-[0.2em] uppercase mb-1" style={{ color: colors.textMuted }}>YOUR CHARM NAME</div>
                  <h4 className="text-4xl sm:text-5xl font-light mb-2">{finalProfile.charmName}</h4>
                  <div className="text-sm tracking-[0.3em] uppercase" style={{ color: colors.textMuted }}>{finalProfile.charmTitle}</div>
                </div>
                <div className="text-xs tracking-[0.2em] mb-6 font-medium uppercase" style={{ color: colors.accent }}>
                  {finalProfile.traits.top1} • {finalProfile.traits.top2}
                </div>
                <p className="text-sm leading-loose text-justify" style={{ color: colors.textMain }}>{finalProfile.charmDesc}</p>
                <div className="mt-5 border bg-white p-4" style={{borderColor:colors.border}}>
                  {item ? <div className="flex items-start gap-4">
                    <a href={item.href} className="shrink-0">
                      <img src={asset(`${IMAGE_BASE}picks/${item.file}`)} alt={item.name} width="80" height="80" className="w-20 h-20 object-cover" />
                    </a>
                    <div className="text-sm leading-relaxed">
                      <a href={item.href} className="font-semibold underline underline-offset-2">{item.name}</a>
                      <p className="mt-1" style={{color:colors.textMuted}}>{item.why}</p>
                    </div>
                  </div>:<p className="text-sm leading-relaxed">流光系列還在選品中。可以先從有動勢的線條開始找。</p>}
                  <a href={finalProfile.category} className="mt-4 block p-3 text-white text-center text-sm" style={{backgroundColor:colors.accent}}>{item?`看${finalProfile.charmName}飾品`:'逛全部商品'}</a>
                </div>
              </div>

              <div>
                <h3 className="text-[10px] font-medium tracking-[0.2em] mb-6 uppercase border-t pt-4" style={{ color: colors.textMuted, borderColor: colors.border }}>CHARM DISTRIBUTION<br/>作答比重（四捨五入）</h3>
                <div className="space-y-6 mb-12">
                  <div>
                    <div className="flex justify-between text-xs mb-2 tracking-wider">
                      <span style={{ color: colors.textMain }}>POWER</span>
                      <span style={{ color: colors.textMuted }}>{pP}%</span>
                    </div>
                    <div className="w-full h-[1px]" style={{ backgroundColor: colors.border }}>
                      <div className="h-[2px]" style={{ width: `${pP}%`, backgroundColor: colors.accent, marginTop: '-0.5px' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-2 tracking-wider">
                      <span style={{ color: colors.textMain }}>FREEDOM</span>
                      <span style={{ color: colors.textMuted }}>{pF}%</span>
                    </div>
                    <div className="w-full h-[1px]" style={{ backgroundColor: colors.border }}>
                      <div className="h-[2px]" style={{ width: `${pF}%`, backgroundColor: colors.accent, marginTop: '-0.5px' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-2 tracking-wider">
                      <span style={{ color: colors.textMain }}>WARMTH</span>
                      <span style={{ color: colors.textMuted }}>{pW}%</span>
                    </div>
                    <div className="w-full h-[1px]" style={{ backgroundColor: colors.border }}>
                      <div className="h-[2px]" style={{ width: `${pW}%`, backgroundColor: colors.accent, marginTop: '-0.5px' }}></div>
                    </div>
                  </div>
                </div>

                <h3 className="text-[10px] font-medium tracking-[0.2em] mb-6 uppercase border-t pt-4" style={{ color: colors.textMuted, borderColor: colors.border }}>ABOUT YOU<br/>核心特質</h3>
                <p className="text-sm leading-loose text-justify mb-6" style={{ color: colors.textMain }}>{finalProfile.aboutYou}</p>
                <div className="flex flex-wrap gap-2">
                  {finalProfile.tags.map((tag, idx) => (
                    <span key={idx} className="text-xs px-3 py-1 border rounded-full tracking-widest" style={{ borderColor: colors.border, color: colors.accent }}>{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="w-full h-4 bg-[#EAE7E0] shadow-inner"></div>

          {/* ==================== PAGE 2 ==================== */}
          <div className="p-6 sm:p-8 md:p-16">
            <h3 className="text-[10px] font-medium tracking-[0.2em] mb-10 text-center uppercase border-t border-b py-4" style={{ color: colors.textMuted, borderColor: colors.border }}>YOUR JEWELRY LANGUAGE</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-y-10 gap-x-6 text-sm text-center mb-16">
              <div>
                <span className="block text-[10px] tracking-[0.2em] mb-3 uppercase" style={{ color: colors.textMuted }}>LINE</span>
                <span className="tracking-wide">{finalProfile.jewelry.line}</span>
              </div>
              <div>
                <span className="block text-[10px] tracking-[0.2em] mb-3 uppercase" style={{ color: colors.textMuted }}>SIZE</span>
                <span className="tracking-wide">{finalProfile.jewelry.size}</span>
              </div>
              <div>
                <span className="block text-[10px] tracking-[0.2em] mb-3 uppercase" style={{ color: colors.textMuted }}>WEIGHT</span>
                <span className="tracking-wide">{finalProfile.jewelry.weight}</span>
              </div>
              <div>
                <span className="block text-[10px] tracking-[0.2em] mb-3 uppercase" style={{ color: colors.textMuted }}>SHINE</span>
                <span className="tracking-wide">{finalProfile.jewelry.shine}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
              <div>
                <h4 className="text-[10px] font-medium tracking-[0.2em] mb-6 uppercase border-b border-dashed pb-2" style={{ color: colors.textMuted, borderColor: colors.border }}>選品方向</h4>
                <ul className="space-y-3">
                  {finalProfile.jewelry.testMatch.map((item, idx) => (
                    <li key={idx} className="text-sm tracking-wide flex items-start">
                      <span className="mr-3 text-lg leading-none mt-[1px]" style={{ color: colors.accent }}>•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-[10px] font-medium tracking-[0.2em] mb-6 uppercase border-b border-dashed pb-2" style={{ color: colors.textMuted, borderColor: colors.border }}>購買前可想想</h4>
                <ul className="space-y-3">
                  {finalProfile.jewelry.avoid.map((item, idx) => (
                    <li key={idx} className="text-sm tracking-wide flex items-start" style={{ color: colors.textMuted }}>
                      <span className="mr-3 text-lg leading-none mt-[1px]">☐</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <h4 className="text-[10px] font-medium tracking-[0.2em] mb-4 uppercase border-t pt-6" style={{ color: colors.textMuted, borderColor: colors.border }}>搭配建議</h4>
              <p className="text-sm leading-loose text-justify mb-16" style={{ color: colors.textMain }}>{finalProfile.jewelry.stylingSuggestion}</p>
            </div>

            <div className="text-center pt-8 border-t" style={{ borderColor: colors.border }}>
              <div className="text-[9px] tracking-[0.4em] uppercase" style={{ color: colors.textMuted }}>Explore Your Charm. Wear It Naturally.</div>
            </div>
          </div>
        </div>

        <details className="mt-8 max-w-[700px] w-full bg-white p-5 border" style={{borderColor:colors.border}}>
          <summary className="cursor-pointer text-sm font-semibold">想告訴我們這份測驗哪裡可以更好？（選填）</summary>
          <label htmlFor="feedback" className="block mt-4 text-sm">你的回饋</label>
          <p className="text-xs mt-2">回饋不會自動送出。下方按鈕只開啟郵件草稿，不會帶入你的暱稱或答案；請不要在回饋填寫敏感資料。</p>
          <textarea id="feedback" className="w-full mt-3 p-3 border" rows="3" value={feedback} maxLength={800} onChange={e=>setFeedback(e.target.value)}/>
          {feedback.trim() && <a className="inline-block mt-3 underline underline-offset-4 text-sm" href={`mailto:wrinestracy14108@gmail.com?subject=${encodeURIComponent('W.RINES 魅力測驗回饋')}&body=${encodeURIComponent(feedback.trim())}`}>用電子郵件分享回饋</a>}
        </details>
        <div className="mt-8 flex gap-8 text-center pb-12">
          <a href="https://wrines.com/" className="text-sm underline underline-offset-4">回 W.RINES 官網</a>
          <button onClick={() => {setUserName('');setAnswers({});setCurrentQuestion(0);setFinalProfile(null);setFeedback('');setAppState('home');}} className="text-xs tracking-[0.2em] transition-colors border-b pb-1" style={{ color: colors.textMuted, borderColor: 'transparent' }} onMouseEnter={(e) => { e.currentTarget.style.color = colors.accent; e.currentTarget.style.borderColor = colors.accent; }} onMouseLeave={(e) => { e.currentTarget.style.color = colors.textMuted; e.currentTarget.style.borderColor = 'transparent'; }}>
            重新測驗
          </button>
        </div>
      </div>
    );
  }

  return null;
}
