const main=document.querySelector('main'), viewer=document.querySelector('dialog')
const editions=[
 {name:'Daybreak',id:'daybreak',covers:[15,5,523,9,264],chapters:[
  ['First Light',[15,35,120,249,2,264]],
  ['The Ceremony',[8,189,93,192,180,342]],
  ['Out in the City',[4,5,363,60,523,251]]]},
 {name:'After Dark',id:'after-dark',covers:[13,319,370,257,320],chapters:[
  ['Blue Hour',[370,365,126,368,387,253]],
  ['The Dance Floor',[6,267,201,108,315,111]],
  ['Under the Stars',[13,319,320,257,66,63]]]}
]
let dark=new Date().getHours()>=18||new Date().getHours()<6
let edition,slide=0,photo=0,current
const modes=document.querySelector('.modes')
function switchWorld(value){
 const top=window.scrollY
 const browsing=document.body.classList.contains('home')
 dark=value
 if(!browsing)location.hash=editions[+dark].id
 else{
  history.replaceState(null,'','#'+editions[+dark].id)
  render()
  scrollTo(0,top)
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   main.animate([{opacity:.22},{opacity:1}],{duration:480})
 }
}
modes.querySelectorAll('button').forEach((el,i)=>el.onclick=()=>switchWorld(Boolean(i)))
const file=(n,small=false)=>'img/'+n+(small?'s':'')+'.jpg'
const arrow=(left=false)=>`<svg width="23" height="18" viewBox="0 0 24 18" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true" style="transform:rotate(${left?180:0}deg)"><path d="M2 9h19m-7-7 7 7-7 7"/></svg>`
function controls(el,i,size,move){
 const fmt=x=>String(x).padStart(2,'0')
 el.innerHTML=`<span>${fmt(i+1)}<i></i>${fmt(size)}</span><button aria-label="Previous">${arrow(true)}</button><button aria-label="Next">${arrow()}</button>`
 el.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{move(j?1:-1);el.querySelectorAll('button')[j].focus({preventScroll:true})})
}
function showSlide(delta=0){
 const list=edition.covers
 slide=(slide+delta+list.length)%list.length
 const hero=document.querySelector('.hero')
 const img=hero.querySelector('img')
 img.src=file(list[slide])
 img.alt=edition.name+' — '+descriptions[list[slide]]
 hero.querySelector('.cover').onclick=()=>openFrame(list[slide])
 controls(hero.querySelector('.steps'),slide,list.length,showSlide)
}
const descriptions={
 15:'A couple beneath a sunlit stone arch',5:'A bright skirt in mid-twirl under the trees',
 523:'A portrait against the Manhattan skyline',9:'A wedding portrait by falling water',
 264:'A walk along the lakeside dock',13:'A couple silhouetted against the bridge lights',
 319:'A kiss beneath the Ferris wheel',370:'New York across the water at dusk',
 257:'A backlit portrait beside the river',320:'A couple in a shower of gold'
}
function openFrame(n){
 const photos=[...new Set([...edition.chapters.flatMap(c=>c[1]),...edition.covers])]
 current={title:edition.name,photos}
 photo=photos.indexOf(n)
 showPhoto()
 viewer.showModal()
}
function showPhoto(delta=0){
 photo=(photo+delta+current.photos.length)%current.photos.length
 const img=viewer.querySelector('img')
 img.src=file(current.photos[photo])
 img.alt=current.title+', photograph '+(photo+1)
 const src=albums.find(a=>a.photos.includes(current.photos[photo]))
 const link=viewer.querySelector('a')
 link.hidden=current===src
 link.href='#'+src.id
 link.textContent=src.title+' ↗'
 controls(viewer.querySelector('.steps'),photo,current.photos.length,showPhoto)
}
viewer.querySelector('#close').onclick=()=>viewer.close()
document.addEventListener('keydown',e=>{
 if(e.target.matches('input')||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.key.toLowerCase()==='l'&&!viewer.open&&!e.repeat){switchWorld(!dark);return}
 const delta={ArrowLeft:-1,ArrowRight:1}[e.key]
 if(!delta)return
 if(viewer.open)showPhoto(delta)
 else if(document.querySelector('.hero')&&scrollY<200)showSlide(delta)
})
function swipe(el,move){
 let x,y
 el.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY}
 el.ontouchend=e=>{
 const dx=e.changedTouches[0].clientX-x
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-y))move(dx<0?1:-1)
 }
}
swipe(viewer,showPhoto)
const meta=a=>`<span class="meta">${a.category} &nbsp; / &nbsp; ${a.place}</span>`
function archive(search,filter){
 main.innerHTML='<section><div class="bar"><h1>Archive</h1><input type="search" aria-label="Search albums" placeholder="Search by name, place or category"></div><div class="filters"><a href="#archive">All albums</a><a href="#Weddings">Weddings</a><a href="#Engagements">Engagements</a></div><div id="results" aria-live="polite"></div></section>'
 const input=main.querySelector('input')
 main.querySelectorAll('.filters a').forEach(link=>link.onclick=()=>{input.value=link.hash==='#archive'?'':link.hash.slice(1);input.oninput()})
 input.value=filter
 input.oninput=()=>{
 main.querySelectorAll('.filters a').forEach(link=>link.classList.toggle('active',link.hash==='#'+(input.value||'archive')))
 const matches=albums.filter(a=>(a.title+' '+a.place+' '+a.category).toLowerCase().includes(input.value.trim().toLowerCase()))
 document.querySelector('#results').innerHTML=matches.map(a=>`<a class="row" href="#${a.id}"><img loading="lazy" src="${file(a.photos[0],true)}" alt=""><div>${a.title}${meta(a)}</div><span class="meta">${a.photos.length} photos</span>${arrow()}</a>`).join('')||'<p>No albums found. Try another name or location.</p>'
 }
 input.oninput()
 if(search)input.focus()
}
function album(a){
 main.innerHTML=`<section><a href="#archive" class="back">← Archive</a><div class="details"><div><h1>${a.title}</h1><p>${meta(a)}</p></div><div class="meta">${a.photos.length} photographs</div></div>
 <div class="grid photos">${a.photos.map((n,i)=>`<button class="frame" aria-label="Open photograph ${i+1}"><img loading="lazy" src="${file(n,true)}" alt=""></button>`).join('')}</div></section>`
 main.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{photo=i;showPhoto();viewer.showModal()})
}
function home(){
 const other=editions[+!dark]
 const covers=edition.covers
 const chapters=edition.chapters.map(([name,ids],i)=>{
  const buttons=ids.map(n=>{
   const a=albums.find(x=>x.photos.includes(n))
   const caption=descriptions[n]||a.title
   return `<button data-frame="${n}" class="tile" aria-label="View ${caption}"><img loading="lazy" src="${file(n,true)}" alt=""><span>${a.title} ↗</span></button>`
  }).join('')
  return `<article id="chapter-${i}"><div class="chapter"><h2>${name}</h2><small>0${i+1+3*Number(dark)} / 06</small></div><div class="mosaic">${buttons}</div></article>`
 }).join('')
 main.innerHTML=`<div class="hero">
 <img fetchpriority="high" alt=""><button class="cover" aria-label="View featured photograph"></button>
 <div class="caption"><div class="eyebrow">A Study in Light &nbsp; / &nbsp; Vol. ${dark?'II':'I'}</div>
 <h1>${edition.name}</h1><button class="cta" id="explore">Explore collection ↓</button></div>
 <div class="steps"></div></div>
 <div class="sequence" id="portfolio">
 ${editions.flatMap((ed,j)=>ed.chapters.map(([name],i)=>`<button data-go="${j}-${i}" class="${ed===edition?'selected':''}"><em>0${j*3+i+1}</em>${name}</button>`)).join('')}
 </div><div class="collection">${chapters}</div>
 <button class="cross"><img alt="" loading="lazy" src="${file(other.covers[0])}"><span><small>${dark?'Back to the daylight':'When the sun went down'}</small>Enter ${other.name} ${arrow()}</span></button>
 <div class="note"><h2>New York City &amp; Atlanta Wedding Photography</h2><p>Indian weddings and engagement portraits from the FengLong Photography archive.</p><a href="#about">About Us ↗</a>　<a href="#archive">Browse the archive ↗</a></div>`
 showSlide()
 swipe(main.querySelector('.hero'),showSlide)
 main.querySelector('#explore').onclick=()=>main.querySelector('#portfolio').scrollIntoView()
 main.querySelectorAll('[data-frame]').forEach(el=>el.onclick=()=>openFrame(+el.dataset.frame))
 main.querySelectorAll('[data-go]').forEach(el=>el.onclick=()=>{
  const [j,i]=el.dataset.go.split('-')
  if(+j!==+dark)switchWorld(Boolean(+j))
  document.querySelector('#chapter-'+i).scrollIntoView()
 })
 main.querySelector('.cross').onclick=()=>{switchWorld(!dark);scrollTo(0,0)}
}
function about(){
 main.innerHTML=`<section class="bio"><figure><img src="img/zac.jpg" alt="Zachary Long with an orange and white cat perched on his head"><figcaption>Zachary “Zac” Long · Original FengLong About page</figcaption></figure>
 <div><div class="eyebrow">From the archive · Zachary Long</div><h1>About Us</h1>
 <p>My wife and I brought two family traditions to our marriage. When it came time to name the studio, we borrowed a little from each side of the family. Feng was her last name and Long was mine.</p>
 <p>I photographed weddings and engagements in New York City, Atlanta and beyond.</p>
 <p>My approach to wedding photography was rooted in artistic, modern photojournalism. I was always pushing the boundaries of light and composition to create artful portraits, while keeping an eye out for the heartfelt moments that unfolded on their own.</p>
 </div>
 <div class="recognition" role="region" aria-labelledby="recognition-title">
 <h2 id="recognition-title">Recognition</h2>
 <p>Fearless Photographers honored my wedding photojournalism with two Fearless Awards.</p>
 <div class="award-pair">
 <figure><a href="img/Zachary-Long-r37.jpg"><img width="900" height="600" src="img/Zachary-Long-r37.jpg" alt="Bride carried in a doli past a Just Us Kids sign"></a>
 <figcaption><a href="https://www.fearlessphotographers.com/gallery/72/collection-37">Collection 37 · April 2017 ↗</a></figcaption></figure>
 <figure><a href="img/Zachary-Long-r49.jpg"><img width="1200" height="800" src="img/Zachary-Long-r49.jpg" alt="A smiling bride surrounded by hands applying turmeric at her haldi ceremony"></a>
 <figcaption><a href="https://www.fearlessphotographers.com/gallery/121/collection-49">Collection 49 · June 2019 ↗</a></figcaption></figure>
 </div>
 <p>FengLong Photography · <span style="white-space:nowrap">2009–2022</span></p>
 <a href="#archive">Explore the archive ↗</a></div></section>`
}
function render(){
 viewer.close()
 const key=location.hash.slice(1)
 const choice=editions.findIndex(e=>e.id===key)
 if(choice>=0)dark=Boolean(choice)
 edition=editions[+dark]
 slide=0
 current=albums.find(a=>a.id===key)
 const filter=['Weddings','Engagements'].includes(key)
 const isHome=!current&&!filter&&!['archive','search','about'].includes(key)
 document.body.classList.toggle('home',isHome)
 document.body.classList.toggle('night',dark)
 modes.querySelectorAll('button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===+dark)))
 document.title=(current?.title||(isHome?'New York City & Atlanta Wedding Photography':key==='about'?'About Us':'Archive'))+' | FengLong Photography'
 if(current)album(current)
 else if(key==='about')about()
 else if(!isHome)archive(key==='search',filter?key:'')
 else home()
 if(key==='portfolio')document.querySelector('#portfolio').scrollIntoView()
 else scrollTo(0,0)
}
window.addEventListener('hashchange',render)
render()
