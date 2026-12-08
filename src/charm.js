const catalog = 'https://wrines.com/category';
const item = id => 'https://wrines.com/item/' + id;

const records = {
  POISE: ['定勢', '你習慣先抓住重點，再用清楚的選擇帶出方向。你的存在感來自有秩序的線條，不必用很多裝飾來強調。', '幾何、俐落', '小至中型', '輪廓清楚', '乾淨金屬光', ['清楚', '果斷', '俐落'], ['四角／八芒星耳釘', '18141PD6ac8e515b61c8', 'eh-2303', '星芒的幾何輪廓很清楚，即使單戴也有焦點。']],
  RESONANCE: ['暖映', '你常先理解別人在意什麼，再讓對方知道有被聽見。圓潤的形狀和柔光，能讓這份親近感自然出現。', '圓潤、柔和', '小至中型', '輕盈', '柔光、珍珠光', ['親近', '細膩', '真誠'], ['淡水米珠戒指', '18141PD6ac8e515d1bf2', '1030', '細小米珠的柔光自然，不會搶過整體穿搭。']],
  FLUX: ['流光', '你在碰到變化時，擅長保留彈性，常能找到另一種走法。垂墜、延伸和會隨動作改變的線條，很適合這種自在感。', '流線、垂墜', '小至中型', '輕盈', '細閃、光影變化', ['靈活', '自在', '流動'], null],
  GRACE: ['溫定', '你能照顧他人的感受，也能把事情穩穩往前推。適合你的飾品有柔和曲線，同時保有清楚的輪廓。', '柔和曲線', '小至中型', '適中', '柔光、珍珠光', ['穩重', '柔韌', '優雅'], ['巴洛克珍珠戒指', 'PD6b1696226c724', 'j626', '珍珠的柔光帶出溫度，不規則輪廓又保留一點個性。']],
  VANGUARD: ['開界', '你有自己的方向，也願意試一條沒走過的路。比起跟著搭配規則，一個不按牌理的小細節更能讓人記住你。', '異形、不對稱', '一處清楚焦點', '有辨識度', '反差、亮面', ['開創', '有主見', '敢嘗試'], ['彩色鋯石耳扣', '18141PD6ac8e5157851c', 'eh-1533a', '用一點彩色鋯石提亮耳側，其他飾品可以留白。']],
  MUSE: ['柔遊', '你擅長留意那些不容易被說清楚的小細節，也願意用自己的方式回應。花、蝶與自然形狀，能放大這份想像力。', '有機、自然曲線', '小至中型', '輕盈', '柔光、細閃', ['細膩', '有想像力', '自在'], ['鏤空蝴蝶耳釘', '18141PD6ac8e515aa254', 'eh-2194', '鏤空線條保留蝴蝶的輪廓，戴起來輕巧，不會太甜。']],
  HARMONY: ['和衡', '你能視情境在主見、體察和探索之間切換。最適合你的不是某個固定風格，而是能反覆搭配的乾淨比例。', '簡約、留白', '小型優先', '輕盈、平衡', '乾淨亮面、細閃', ['平衡', '耐看', '有彈性'], ['迷你五角星耳釘', '18141PD6ac8e515837f9', 'eh-1912', '小尺寸星芒留得住細節，又容易和你平常戴的飾品疊搭。']],
};

const axisKeys = ['Power', 'Warmth', 'Freedom'];
// Reference answer mixes for Power, Warmth and Freedom, not population norms.
const references = {
  POISE: [65, 17.5, 17.5],
  RESONANCE: [17.5, 65, 17.5],
  FLUX: [17.5, 17.5, 65],
  GRACE: [46, 46, 8],
  VANGUARD: [46, 8, 46],
  MUSE: [8, 46, 46],
  HARMONY: [100 / 3, 100 / 3, 100 / 3],
};

const gestures = {
  POISE: ['先抓住重點、讓方向清楚', '有俐落邊緣的開口戒指', '一點幾何線條'],
  RESONANCE: ['察覺對方的感受、拉近距離', '圓珠耳釘', '一點柔和的珠光'],
  FLUX: ['保留彈性、隨情境調整', '會隨步伐晃動的細鏈耳環', '一點垂墜的動態'],
  GRACE: ['顧及感受，同時讓事情往前走', '有弧線、輪廓清楚的戒指', '一點柔和的弧線'],
  VANGUARD: ['沿著自己的方向試新做法', '造型略不對稱的耳扣', '一點不對稱的反差'],
  MUSE: ['觀察細節，用自己的方式表達', '葉形或花瓣造型的戒指', '一點自然形狀的細節'],
  HARMONY: ['在不同場合切換做法', '比例乾淨的細鍊', '一段乾淨的留白'],
};

export function rankCharms(scores) {
  const points=axisKeys.map(axis=>scores[axis] ?? 0);
  const total=points.reduce((sum,value)=>sum+value,0);
  const mix=points.map(value=>total ? 100*value/total : 100/3);
  // Normalize Euclidean distance by the largest distance between two mixes.
  // Rank using displayed tenths. Identical displayed scores share a rank.
  const ordered=Object.entries(references).map(([id, reference], index)=>({
    id,name:records[id][0],index,
    tenths:Math.round(1000-10*Math.hypot(...mix.map((value,i)=>value-reference[i]))/Math.SQRT2),
  })).sort((a,b)=>b.tenths-a.tenths || a.index-b.index);
  return ordered.map(({id,name,tenths},i)=>({
    id,name,tenths,
    score:(tenths/10).toFixed(1),
    rank:i>0 && ordered[i-1].tenths===tenths
      ? ordered.findIndex(entry=>entry.tenths===tenths)+1 : i+1,
  }));
}

export function classify(scores) {
  return rankCharms(scores)[0].id;
}

export function report(scores, answers={}) {
  const ranking=rankCharms(scores);
  const [primary,secondary]=ranking;
  const id=primary.id;
  const [charmName,charmDesc,line,size,weight,shine,tags,product]=records[id];
  const gap=primary.tenths-secondary.tenths;
  const closeness=gap===0?'tie':gap<=60?'close':gap<=150?'blend':'lead';
  const [firstGesture,,firstAccent]=gestures[id];
  const [secondGesture,secondPiece,secondAccent]=gestures[secondary.id];
  const [,,secondLine]=records[secondary.id];
  const otherTies=ranking.slice(2).filter(charm=>charm.tenths===secondary.tenths);
  const tieNote=otherTies.length
    ? `${otherTies.map(charm=>charm.name).join('、')}也同為第 ${secondary.rank} 名。這裡依固定順序選兩組解讀，同分不代表誰比較強。`
    : gap===0?'兩組並列第一；顯示順序不代表強弱。':'';
  const aboutYou={
    tie:`「${charmName}」和「${secondary.name}」同分。你可以先看當下更想${firstGesture}，還是${secondGesture}，不用硬挑一個代表自己。`,
    close:`這兩組很接近。你可能在有些場合想${firstGesture}，換個場合又想${secondGesture}，兩面都不必藏起來。`,
    blend:`「${charmName}」略偏前。可以先試著${firstGesture}，也可以在需要時${secondGesture}。`,
    lead:`這次的答案更靠近「${charmName}」：${firstGesture}是較鮮明的線索。「${secondary.name}」是另一個可嘗試的方向，不必每次都用同樣的比例呈現。`,
  }[closeness];
  const category=id==='FLUX'?catalog:`${catalog}/${encodeURIComponent(charmName+id)}`;
  const occasion={A:'你偏好日常配戴，',B:'你多半在聚會或特別出門時戴飾品，',C:'你會依心情或穿搭選飾品，'}[answers[28]];
  const style={A:'可以先從手邊最常戴的飾品開始。',B:'想成套戴時，讓兩件飾品用同一色調就不容易搶戲。',C:'喜歡換搭法的話，可以把第二件換到不同部位，看看視線會落在哪裡。'}[answers[29]];
  const lines={A:'幾何俐落',B:'圓潤柔和',C:'自然不規則'};
  const surface={A:'乾淨金屬光澤',B:'柔和珍珠光',C:'有辨識度的設計'};
  const presence={A:'小巧細緻',B:'比例適中',C:'明顯焦點'};
  const impression={A:'精緻俐落',B:'自然親切',C:'有記憶點'};
  const buy={
    24:{A:'先看設計是否真的吸引你',B:'先確認材質與做工是否符合期待',C:'先比較材質與價格'},
    25:{A:'把耐看度放在第一位',B:'選能說出你風格的設計',C:'留意做工與實際佩戴感'},
    26:{A:'猶豫時先核對價格和材質',B:'猶豫時先想一個會戴它的場合',C:'猶豫時別急著購買'},
    27:{A:'不求多，選能長期配戴的款式',B:'真的喜歡再買，不用湊一整套',C:'先用一件單品嘗試不同風格'},
  };
  const preferredLine=lines[answers[20]]??line;
  const preferredFinish=surface[answers[21]]??shine;
  const scale=presence[answers[22]]??size;
  const sizeInstruction={A:'挑小巧一點，讓細節近看才被發現。',B:'選中等尺寸，讓衣服與飾品都留有空間。',C:'把焦點集中在一件，其餘配件簡化。'}[answers[22]]??'';
  const startingPiece={A:'找輪廓俐落的耳釘',B:'試一副圓弧形的耳扣',C:'試一枚輪廓不規則的戒指'}[answers[20]]??`從${line}的飾品開始`;
  const finishInstruction={A:'保留乾淨的金屬光',B:'搭一點柔和的珍珠光',C:'保留一個有辨識度的設計細節'}[answers[21]]??`保留${shine}`;
  const pairing=closeness==='lead'
    ? `再用${secondAccent}呼應「${secondary.name}」，點到為止就好。`
    : `一套穿搭可以用${firstAccent}呼應「${charmName}」，換一套則試${secondPiece}，讓「${secondary.name}」也有當主角的機會。`;
  return {
    charmName,charmTitle:id,charmDesc,category, ranking, primary,secondary,
    secondDesc:records[secondary.id][1],gap:(gap/10).toFixed(1),closeness,aboutYou,tieNote,
    tags,finalScores:scores,
    product:product?{name:product[0],href:item(product[1]),file:product[2]+'.jpg',why:product[3]}:null,
    jewelry:{
      line:preferredLine,size:scale,weight,shine:preferredFinish,
      testMatch:[`「${charmName}」的線條：${line}`,`「${secondary.name}」的線條：${secondLine}`,`你想留下的印象：${impression[answers[23]]??'自然有辨識度'}`],
      avoid:[24,25,26,27].map(i=>buy[i][answers[i]]).filter(Boolean),
      stylingSuggestion:`${occasion??''}可以先${startingPiece}，${finishInstruction}。${sizeInstruction}${pairing}${style??''}`,
    },
  };
}
