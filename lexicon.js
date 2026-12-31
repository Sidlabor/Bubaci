'use strict'
// Stable English keys keep the learner's progress across changes in lesson order.
const topics=[
 ['Zvířata','🐾',30,`🐱|kočka|cat
🐶|pes|dog
🐴|kůň|horse
🐟|ryba|fish
🦉|sova|owl
🐸|žába|frog
🐘|slon|elephant
🐝|včela|bee
🐭|myš|mouse
🦆|kachna|duck
🐰|králík|rabbit
🐻|medvěd|bear
🐍|had|snake
🐢|želva|turtle
🦊|liška|fox
🦁|lev|lion
🐷|prase|pig
🐮|kráva|cow
🐑|ovce|sheep
🐔|slepice|hen
🐵|opice|monkey
🐯|tygr|tiger
🦒|žirafa|giraffe
🦓|zebra|zebra
🐧|tučňák|penguin
🐬|delfín|dolphin
🐳|velryba|whale
🐺|vlk|wolf
🦋|motýl|butterfly
🐌|šnek|snail`],
 ['Barvy','🎨',12,`#e93641|červená|red
#2174ee|modrá|blue
#fdda12|žlutá|yellow
#26a34f|zelená|green
#ff8421|oranžová|orange
#8f38d4|fialová|purple
#ff86bf|růžová|pink
#854329|hnědá|brown
#17141d|černá|black
#ffffff|bílá|white
#9496a2|šedá|grey
#27d3c7|tyrkysová|turquoise`],
 ['Čísla','🔢',20,`1|jedna|one
2|dva|two
3|tři|three
4|čtyři|four
5|pět|five
6|šest|six
7|sedm|seven
8|osm|eight
9|devět|nine
10|deset|ten
11|jedenáct|eleven
12|dvanáct|twelve
13|třináct|thirteen
14|čtrnáct|fourteen
15|patnáct|fifteen
16|šestnáct|sixteen
17|sedmnáct|seventeen
18|osmnáct|eighteen
19|devatenáct|nineteen
20|dvacet|twenty`],
 ['Ovoce a zelenina','🍎',25,`🍎|jablko|apple
🍌|banán|banana
🍐|hruška|pear
🍓|jahoda|strawberry
🍋|citron|lemon
🍉|meloun|watermelon
🍇|hrozny|grapes
🍒|třešně|cherries
🍑|broskev|peach
🍍|ananas|pineapple
🥝|kiwi|kiwi
🥭|mango|mango
🫐|borůvky|blueberries
🥥|kokos|coconut
🥑|avokádo|avocado
🥕|mrkev|carrot
🥔|brambora|potato
🍅|rajče|tomato
🥒|okurka|cucumber
🌽|kukuřice|corn
🥦|brokolice|broccoli
🧅|cibule|onion
🧄|česnek|garlic
🍆|lilek|aubergine
🌶️|chilli paprička|chilli pepper`],
 ['Jídlo a pití','🥛',25,`🍞|chléb|bread
🥛|mléko|milk
🧀|sýr|cheese
🥚|vejce|egg
💧|voda|water
🍵|čaj|tea
🧃|džus|juice
🍰|dort|cake
🍪|sušenka|biscuit
🍦|zmrzlina|ice cream
🍫|čokoláda|chocolate
🍯|med|honey
🥞|lívance|pancakes
🥟|knedlíček|dumpling
🍲|polévka|soup
🍕|pizza|pizza
🥪|sendvič|sandwich
🥗|salát|salad
🍚|rýže|rice
🍝|špagety|spaghetti
🍟|hranolky|chips
🥐|croissant|croissant
🧈|máslo|butter
🍿|popcorn|popcorn
🥨|preclík|pretzel`],
 ['Lidské tělo','👁️',20,`👁️|oko|eye
👂|ucho|ear
👃|nos|nose
👄|ústa|mouth
✋|ruka|hand
🦶|chodidlo|foot
🦷|zub|tooth
👅|jazyk|tongue
🦵|noha|leg
💪|paže|arm
👆|prst|finger
👍|palec|thumb
🧠|mozek|brain
🦴|kost|bone
❤️|srdce|heart
🧑|hlava|head
💇|vlasy|hair
👣|chodidla|feet
🫁|plíce|lungs
knee|koleno|knee`],
 ['Rodina','🏡',12,`👩|maminka|mum
👨|tatínek|dad
👧|sestra|sister
👦|bratr|brother
👶|miminko|baby
👵|babička|grandma
👴|dědeček|grandpa
👨‍👩‍👧‍👦|rodina|family
👩‍👦|syn|son
👨‍👧|dcera|daughter
👫|rodiče|parents
👧👦|děti|children`],
 ['Doprava','🚗',20,`🚗|auto|car
🚌|autobus|bus
🚆|vlak|train
🚲|jízdní kolo|bike
✈️|letadlo|plane
🚁|vrtulník|helicopter
🚢|loď|ship
🚜|traktor|tractor
🚛|nákladní auto|lorry
🚒|hasičské auto|fire engine
🚑|sanitka|ambulance
🚓|policejní auto|police car
🚕|taxík|taxi
🛴|koloběžka|scooter
🏍️|motorka|motorbike
🚀|raketa|rocket
🚋|tramvaj|tram
🛶|kánoe|canoe
⛵|plachetnice|sailing boat
🚇|metro|underground`],
 ['Oblečení','🧥',20,`👕|tričko|T-shirt
👖|kalhoty|trousers
👗|šaty|dress
🧦|ponožky|socks
👟|bota|shoe
🧢|kšiltovka|cap
👒|klobouk|hat
🧣|šála|scarf
🧤|rukavice|gloves
🧥|kabát|coat
🩳|kraťasy|shorts
👔|kravata|tie
👢|kozačka|boot
🩱|plavky|swimsuit
👓|brýle|glasses
🕶️|sluneční brýle|sunglasses
🎒|batoh|backpack
👜|kabelka|handbag
💍|prsten|ring
⌚|hodinky|watch`],
 ['Domov a nábytek','🏠',25,`🏠|dům|house
🚪|dveře|door
🪟|okno|window
🛏️|postel|bed
🪑|židle|chair
🛋️|pohovka|sofa
🪞|zrcadlo|mirror
🛁|vana|bath
🚿|sprcha|shower
🚽|záchod|toilet
🪥|kartáček na zuby|toothbrush
🧼|mýdlo|soap
🧹|koště|broom
🪣|kbelík|bucket
🗝️|klíč|key
🕰️|hodiny|clock
💡|žárovka|light bulb
📺|televize|television
☎️|telefon|phone
📻|rádio|radio
🕯️|svíčka|candle
🥄|lžíce|spoon
☕|šálek|cup
🫖|konvice|teapot
🧺|koš|basket`],
 ['Příroda a počasí','🌳',25,`🌞|slunce|sun
🌙|měsíc|moon
⭐|hvězda|star
🌳|strom|tree
🌸|květina|flower
🍃|list|leaf
🌱|klíček|sprout
🌵|kaktus|cactus
🍄|houba|mushroom
🪨|kámen|rock
⛰️|hora|mountain
🌋|sopka|volcano
🏝️|ostrov|island
🏖️|pláž|beach
🌊|vlna|wave
🌈|duha|rainbow
☁️|mrak|cloud
🌧️|déšť|rain
❄️|sněhová vločka|snowflake
⛄|sněhulák|snowman
💨|vítr|wind
⚡|blesk|lightning
🌪️|tornádo|tornado
🔥|oheň|fire
🧊|led|ice`],
 ['Hračky a sport','🧸',20,`🧸|plyšový medvěd|teddy bear
⚽|fotbalový míč|football
🏀|basketbal|basketball
🎾|tenis|tennis
🏒|lední hokej|ice hockey
🛷|sáňky|sledge
🎿|lyže|skis
⛸️|brusle|ice skate
🛹|skateboard|skateboard
🪁|papírový drak|kite
🪀|jojo|yo-yo
🧩|skládačka|puzzle
🎲|hrací kostka|dice
♟️|šachy|chess
🪆|panenka|doll
🎈|balónek|balloon
🤖|robot|robot
🥁|buben|drum
🎸|kytara|guitar
🎨|barvy na malování|paints`],
 ['Co děláme','🏃',25,`🏃|běhat|run
🚶|chodit|walk
🏊|plavat|swim
😴|spát|sleep
🍽️|jíst|eat
🥤|pít|drink
📖|číst|read
✍️|psát|write
🖍️|kreslit|draw
🎤|zpívat|sing
💃|tančit|dance
🤸|cvičit|exercise
👂🎵|poslouchat|listen
👀|dívat se|look
👋|mávat|wave goodbye
👏|tleskat|clap
😂|smát se|laugh
😭|plakat|cry
🧗|lézt|climb
🧑‍🍳|vařit|cook
🚴|jezdit na kole|cycle
✈️☁️|létat|fly
🧍|stát|stand
🧎|klečet|kneel
🤗|obejmout|hug`],
 ['Pocity','😊',10,`😃|šťastný|happy
😢|smutný|sad
😠|rozzlobený|angry
😨|vyděšený|scared
🥱|unavený|tired
😲|překvapený|surprised
🤒|nemocný|ill
🤩|nadšený|excited
😳|rozpačitý|embarrassed
😌|klidný|calm`],
 ['Tvary a směry','🔷',11,`🔵|kruh|circle
🟨|čtverec|square
🔺|trojúhelník|triangle
▬|obdélník|rectangle
🔷|kosočtverec|diamond
⬅️|vlevo|left
➡️|vpravo|right
⬆️|nahoru|up
⬇️|dolů|down
↔️|vodorovně|horizontally
↕️|svisle|vertically`]
]

const lexicon=topics.flatMap(([title,icon,total,raw],cat)=>{
 const rows=raw.split('\n')
 if(rows.length!==total)throw Error(title)
 return rows.map((line,index)=>{
  const [glyph,cs,en]=line.split('|')
  return {glyph,cs,en,id:en.toLowerCase(),index,cat}
 })
})
const wordById=new Map(lexicon.map(w=>[w.id,w]))
const byTopic=topics.map((_,i)=>lexicon.filter(w=>w.cat===i))
if(lexicon.length!==300||wordById.size!==300)throw Error('Slovníček není úplný.')
function glyph(w){
 if(w.cat===1)return `<i class="swirl" style="--dye:${w.glyph}"></i>`
 if(w.cat===2)return `<span class="digitPic">${w.glyph}<small>${'●'.repeat(+w.glyph).match(/.{1,5}/g).join(' ')}</small></span>`
 if(w.id==='knee')return '<svg class="knee" viewBox="0 0 96 96" fill="none" stroke-linecap="round"><path d="M17 25L60 35 48 77H70" stroke="#542354" stroke-width="26"/><path d="M17 25L60 35 48 77H70" stroke="#f8b773" stroke-width="19"/><circle cx="60" cy="35" r="19" stroke="#f24143" stroke-width="6"/><path d="M83 11L72 22" stroke="#f24143" stroke-width="5"/></svg>'
 if(w.id==='rectangle')return '<i class="rectPic"></i>'
 return `<span class="wordGlyph ${['children','listen','fly'].includes(w.id)?'twin':''}">${w.glyph}</span>`
}
function notebook(){
 return data.study??={log:{},round:0,points:0,done:{},chapter:0}
}
const recordOf=w=>notebook().log[w.id]||{}
const learned=w=>(recordOf(w).streak||0)>=2
const toReview=w=>!!recordOf(w).retry
const seen=w=>!!recordOf(w).seen
function availableWords(cat){
 const arr=byTopic[cat],done=arr.filter(w=>recordOf(w).passed).length
 return arr.slice(0,Math.min(arr.length,4+4*Math.floor(done/4)))
}
let bookCat=-1,bookFilter=0
function openBook(){
 hush()
 popup('Obrázkový slovníček',`<div class="studyHead">${hubLink()}${btn('subject(0)','🇬🇧 Lekce','Lekce angličtiny')}</div><div class="bookTools">
 <input type="search" id="bookSearch" placeholder="Hledej česky nebo anglicky" aria-label="Hledat slovíčko" oninput="refreshBook()">
 <select aria-label="Téma" onchange="bookCat=Number(this.value);refreshBook()"><option value="-1">Všech 15 témat</option>${topics.map(([title,ico],i)=>`<option value="${i}" ${bookCat===i?'selected':''}>${ico} ${title}</option>`).join('')}</select></div>
 <div id="bookTabs" class="choices bookTabs"></div><p id="bookInfo" class="hint"></p>
 <div id="bookList" class="wordBook"></div>`,true)
 refreshBook()
}
function refreshBook(){
 const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
 const term=clean(document.getElementById('bookSearch')?.value||'')
 const arr=(bookCat<0?lexicon:byTopic[bookCat]).filter(w=>clean(w.cs+' '+w.en).includes(term))
 const groups=[arr,arr.filter(seen),arr.filter(toReview),arr.filter(learned)]
 document.getElementById('bookTabs').innerHTML=['Vše','Probráno','Zopakovat','Umím'].map((x,i)=>btn(`bookFilter=${i};refreshBook()`,x+' · '+groups[i].length,'',i===bookFilter?'on':'')).join('')
 document.getElementById('bookInfo').textContent='Klepni na kartičku pro poslech. '+lexicon.filter(learned).length+' z 300 slov už umíš.'
 document.getElementById('bookList').innerHTML=groups[bookFilter].map(w=>{
  const id=lexicon.indexOf(w)
  return btn(`speakWord(${id})`,`<span class="bookPic">${glyph(w)}</span><strong>${w.en}</strong><span>${w.cs}</span><small>${learned(w)?'✓':toReview(w)?'↻':seen(w)?'●':''}</small>${icon('sound')}`,w.cs+', '+w.en,learned(w)?'mastered':'').replace('<button ','<button '+readAttr(w.cs+'. Anglicky se řekne',w.id)+' ')
 }).join('')||'<p>Žádné kartičky v tomto výběru.</p>'
}
function speakWord(i){
 const w=lexicon[i]
 if(w){wordProgress(w).seen=true;save();say(w.cs+'. Anglicky se řekne',w.id,true)}
}


