
const paths={
 star:'<path fill="#ffad16" stroke="#812e17" stroke-width="2" d="M24 3Q26 3 32 15L44 17Q48 18 44 23L36 31L38 42Q38 47 33 44L24 39L14 44Q9 46 10 41L12 30L3 22Q0 17 5 17L17 15Q22 3 24 3Z"/><path fill="#ffeb59" stroke="none" d="M24 5L31 17L44 19L32 27L34 39L24 33L13 39L16 28L5 20L19 17Z"/><path fill="white" stroke="none" d="M24 7L22 20L9 20L20 17Z"/>',
 lock:'<path stroke="#291739" stroke-width="13" d="M13 24V16a11 11 0 0122 0V24"/><path stroke="#e1d8fa" stroke-width="6" d="M13 23V16a11 11 0 0122 0V23"/><rect x="6" y="19" width="36" height="26" rx="7" fill="#ffbf35" stroke="#291739"/><path d="M12 24H36" stroke="#ffed88"/><path stroke="#50304c" d="M24 32v5"/><circle fill="#50304c" stroke="none" cx="24" cy="31" r="4"/>',
 sound:'<path d="M5 18H13L24 8V40L13 30H5Z" fill="currentColor"/><path d="M31 16Q38 24 31 32M37 9Q51 24 37 39"/>',
 mute:'<path d="M5 18H13L24 8V40L13 30H5Z" fill="currentColor"/><path d="M32 18L44 30M44 18L32 30"/>',
 gear:'<path fill="currentColor" fill-rule="evenodd" stroke-width="2" d="M19 3H29L30 9L35 11L40 9L45 17L40 21V27L45 31L40 39L34 37L30 39L29 45H19L18 39L13 37L8 39L3 31L8 27V21L3 17L8 9L14 11L18 9ZM24 15a9 9 0 1 0 .1 0Z"/>',
 edit:'<path d="M6 42L9 30L33 6Q36 3 42 10Q44 13 41 16L18 39Z" fill="#ffc34c" stroke="#3b214e"/><path d="M30 10L38 18M10 30L18 38" stroke="#3b214e"/>',
 close:'<path d="M12 12L36 36M12 36L36 12" stroke-width="7"/>',
 play:'<path d="M13 5Q10 4 10 9V39Q10 45 16 42L42 27Q46 24 42 21Z" stroke="none" fill="currentColor"/>',
 cards:'<g stroke="#281441" stroke-width="2.5"><rect x="6" y="6" height="34" width="23" rx="4" fill="#5eddfb" transform="rotate(-16 18 23)"/><g transform="rotate(12 30 25)"><rect x="16" y="6" width="26" height="36" rx="4" fill="#ffda59"/><rect x="19" y="9" width="20" height="30" rx="2" stroke="none" fill="#984cee"/><path d="M29 14L32 21L39 23L33 27L34 34L29 30L23 34L25 27L19 23L26 21Z" stroke="none" fill="#fff49c"/></g></g>',
 check:'<path d="M6 25L19 37L42 10" stroke-width="8"/>',
 pause:'<path d="M16 10V38M32 10V38" stroke-width="9"/>',
 help:'<path d="M13 15Q15 6 25 6C39 6 39 19 29 23Q24 25 24 30M24 39V40" stroke-width="6"/>',
 bat:'<path d="M1 22Q8 10 20 24L21 18L25 22L30 18L29 24Q39 13 48 22Q38 22 39 31Q31 28 25 38Q19 27 11 31Q10 22 1 22Z" fill="#241039" stroke="none"/>'
}
function icon(name){return `<svg class="icon ${name}" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`}
const colors=['#27b5ea','#9252ed','#fa4e67','#19be84','#ff9821','#ee69c7'], hair=['#733417','#ffb42c','#282036','#b54326','#7439bb'], skin=['#ffcca0','#e79b61','#a45a39','#6b392a']
function hero(h,head=false){
 const c=colors[h.c],f=hair[h.f],s=skin[h.s]
 return `<svg class="kid" viewBox="${head?'10 4 140 140':'0 0 160 222'}" fill="${s}" stroke="#2b1640" stroke-linejoin="round" stroke-linecap="round" stroke-width="4" aria-hidden="true">
 ${h.g?`<g fill="${f}"><path d="M45 55Q-1 35 14 112L9 132Q54 128 47 92M114 55Q162 35 146 112L151 132Q106 128 112 92"/></g>`:''}
 <path d="M54 120Q43 160 19 195Q70 209 141 195Q115 145 106 120Z" fill="${c}"/>
 <path d="M50 168V201H74L80 181L87 201H110V168" fill="#463779"/>
 <path d="M75 199Q46 190 40 206Q37 218 75 213ZM86 199Q114 190 120 206Q123 218 86 213Z" fill="#79432c"/>
 <circle cx="34" cy="162" r="12"/><circle cx="126" cy="162" r="12"/>
 <path d="M54 120L28 144L46 161L54 151L${h.o===1?'36 186Q80 199 124 186':'50 175H110'}L106 151L114 161L132 144L106 120Z" fill="${c}"/>
 ${h.o===2?'<path d="M58 127V148H102V127H109V175H51V127Z" fill="#38377f"/><path d="M68 153H92V161Q80 175 68 161Z" fill="#797bd2"/>':'<path d="M80 136L86 146L98 148L89 156L91 168L80 162L69 168L71 156L62 148L74 146Z" fill="#ffdb43" stroke-width="2"/>'}
 <circle cx="24" cy="90" r="12"/><circle cx="136" cy="90" r="12"/>
 <rect x="25" y="31" width="110" height="100" rx="46"/>
 <path fill="${f}" d="M22 84Q6 48 32 32L21 26L56 22Q74 -1 100 13L95 20Q148 13 139 84Q119 73 111 51Q92 76 60 68L76 49Q52 72 35 66L29 85Z"/>
 <path stroke="white" opacity=".22" fill="none" stroke-width="7" d="M41 42Q54 32 64 32M77 26L83 24"/>
 <g fill="#291630"><ellipse cx="57" cy="87" rx="6" ry="10"/><ellipse cx="103" cy="87" rx="6" ry="10"/><path d="M68 105Q80 109 92 105Q80 129 68 105Z" stroke-width="3"/></g>
 <g fill="white" stroke="none"><circle cx="55" cy="83" r="3"/><circle cx="101" cy="83" r="3"/></g>
 <path d="M40 101L48 102M112 102L120 101" stroke="#ff6c70" stroke-width="7" opacity=".55"/>
 </svg>`
}
const files='krecak hadak myvalak krokodylak kostlivak zombik pavoucak dinosaurak zralocak meduzak chobotnicak dracak vosak gorilak rybak zabak'.split(' ')
function picture(i,form){return i===16?'zelvak.png':`assets/postavy/${files[i]}_${form}.png`}
function monster(i,form='A'){return `<span aria-hidden="true" class="monster phase${form} ${i===16?'turtle':''}" style="background-image:url(${picture(i,form)});background-position:${i===16?'ABC'.indexOf(form)*50:50}% 50%"></span>`}
function base(i,mode){
 let rim=mode==='now'?'#ffcd32':mode==='won'?'#58efb1':'#a592c9',top=mode==='now'?'#fff39a':mode==='won'?'#b8ffe0':'#76699e'
 return `<svg class="base" viewBox="0 0 220 86" aria-hidden="true"><ellipse cx="110" cy="52" rx="109" ry="32" fill="#180b37" opacity=".47"/><path d="M8 32V48A102 31 0 00212 48V32Z" fill="#493575" stroke="#271841" stroke-width="5"/><path fill="#261b49" d="M37 53L40 68L46 70L47 54M93 57L95 79H101L103 65M163 57L162 74L167 73L170 55M196 47L194 65L199 61L200 46"/><ellipse cx="110" cy="33" rx="102" ry="31" fill="${rim}" stroke="#261844" stroke-width="4"/><ellipse cx="110" cy="31" rx="94" ry="25" fill="${top}" stroke="#fff" stroke-opacity=".6" stroke-width="3"/><ellipse cx="110" cy="31" rx="75" ry="20" fill="#29104d" opacity=".23"/></svg>`
}

