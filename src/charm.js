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
const basic = {Power:'POISE',Warmth:'RESONANCE',Freedom:'FLUX'};
const dual = {'Freedom+Power':'VANGUARD','Freedom+Warmth':'MUSE','Power+Warmth':'GRACE'};

export function classify(scores) {
  const ordered = axisKeys.map(axis => [axis, scores[axis] ?? 0]).sort((a,b)=>b[1]-a[1]);
  const total = ordered.reduce((a,x)=>a+x[1],0);
  if (!total) return 'HARMONY';
  const [[a,hi],[b,mid],[,lo]]=ordered;
  if ((hi-lo)*100<=8*total) return 'HARMONY';
  if ((hi-mid)*100<=8*total && ((mid-lo)*100>=6*total || (hi===mid && lo<mid))) return dual[[a,b].sort().join('+')];
  return basic[a];
}

export function report(scores, answers) {
  const id=classify(scores);
  const [charmName,charmDesc,line,size,weight,shine,tags,product]=records[id];
  const names={Power:'力量',Warmth:'溫度',Freedom:'自由'};
  const axes=axisKeys.slice().sort((a,b)=>scores[b]-scores[a]);
  const category=id==='FLUX'?catalog:`${catalog}/${encodeURIComponent(charmName+id)}`;
  const occasion={A:'平常每天戴',B:'出門或聚會時戴',C:'依穿搭和心情決定是否佩戴'}[answers[28]];
  const style={A:'先用一件熟悉的飾品當主角。',B:'同一套穿搭裡，讓飾品共享一個線條或色調。',C:'先挑一件焦點，再試一個和它不同質感的搭法。'}[answers[29]];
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
  return {
    charmName,charmTitle:id,charmDesc,category,
    aboutYou:id==='HARMONY'?'三個方向的作答比重接近；你可以依不同場合，選擇讓哪一面更明顯。':`這次答案中，「${names[axes[0]]}」與「${names[axes[1]]}」的比重較高。這是目前的風格線索，不是固定的人格標籤。`,
    tags,traits:{top1:names[axes[0]],top2:names[axes[1]]},finalScores:scores,
    product:product?{name:product[0],href:item(product[1]),file:product[2]+'.jpg',why:product[3]}:null,
    jewelry:{line:lines[answers[20]]??line,size:presence[answers[22]]??size,weight,shine:surface[answers[21]]??shine,
      testMatch:[`魅力線索：${line}`,`你想留下的印象：${impression[answers[23]]??'自然有辨識度'}`],
      avoid:[24,25,26,27].map(i=>buy[i][answers[i]]).filter(Boolean),
      stylingSuggestion:`${occasion?'如果你習慣'+occasion+'，':''}${style??'先戴一件能帶出這種線條的飾品。'}${id==='FLUX'?'例如試著觀察，垂墜飾品在走動時帶出的線條。':''}`
    },
  };
}
