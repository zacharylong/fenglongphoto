const main=document.querySelector('main'), viewer=document.querySelector('dialog')
const byCover=n=>albums.find(a=>a.photos[0]===n)
const featured=[13,5,9,4,6].map(byCover)
const portfolio=[9,5,8,4,10,3,6,2,12,1,7,11].map(byCover)
portfolio.unshift(...albums.filter(a=>['Band','Sports','Personal'].includes(a.category)))
const categories=['All','Weddings','Engagements','Sports','Band']
if(portfolio.some(a=>a.category==='Personal'))categories.push('Personal')
let slide=0,photo=0,current
const file=(n,small=false)=>'img/'+n+(small?'s':'')+'.jpg'
const arrow=(left=false)=>`<svg width="23" height="18" viewBox="0 0 24 18" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true" style="transform:rotate(${left?180:0}deg)"><path d="M2 9h19m-7-7 7 7-7 7"/></svg>`
function controls(el,i,size,move){
 const fmt=x=>String(x).padStart(2,'0')
 el.innerHTML=`<span>${fmt(i+1)}<i></i>${fmt(size)}</span><button aria-label="Previous">${arrow(true)}</button><button aria-label="Next">${arrow()}</button>`
 el.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{move(j?1:-1);el.querySelectorAll('button')[j].focus({preventScroll:true})})
}
function showSlide(delta=0){
 slide=(slide+delta+featured.length)%featured.length
 const a=featured[slide]
 document.querySelector('.hero img').src=file(a.photos[0])
 document.querySelector('.caption').innerHTML=`<div class="eyebrow">${a.category}</div><h1>${a.title}</h1><a class="cta" href="#${a.id}">View gallery ${arrow()}</a>`
 controls(document.querySelector('.hero .steps'),slide,featured.length,showSlide)
}
function showPhoto(delta=0){
 photo=(photo+delta+current.photos.length)%current.photos.length
 const img=viewer.querySelector('img')
 img.src=file(current.photos[photo])
 img.alt=current.title+', photograph '+(photo+1)
 controls(viewer.querySelector('.steps'),photo,current.photos.length,showPhoto)
}
viewer.querySelector('#close').onclick=()=>viewer.close()
document.addEventListener('keydown',e=>{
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
function home(category){
 const selected=portfolio.filter(a=>category==='All'||a.category===category)
 const cards=selected.map(a=>`<a href="#${a.id}"><span class="frame"><img src="${file(a.photos[0],true)}" alt="" loading="lazy"></span><h3>${a.title}</h3>${meta(a)}</a>`).join('')
 main.innerHTML=`<div class="hero"><img alt="" fetchpriority="high"><div class="caption" aria-live="polite"></div><div class="steps"></div></div>
 <section id="portfolio"><div class="bar"><h2>Selected Work</h2><div class="filters">${categories.map(c=>`<a class="${category===c?'active':''}" href="#${c}">${c}</a>`).join('')}</div></div>
 ${cards?'<div class="grid">'+cards+'</div>':`<p class="empty">${category==='Band'?'My son’s band performances are part of my photography these days.':'I still bring my camera to the sidelines for game days.'} No public albums here yet.</p><p class="empty"><a href="#archive">Browse the archive</a></p>`}</section>`
 showSlide()
 swipe(document.querySelector('.hero'),showSlide)
}
function archive(search){
 main.innerHTML='<section><div class="bar"><h1>Archive</h1><input type="search" aria-label="Search albums" placeholder="Search by name, place or category"></div><div id="results" aria-live="polite"></div></section>'
 const input=main.querySelector('input')
 input.oninput=()=>{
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
function render(){
 viewer.close()
 const key=location.hash.slice(1)
 current=albums.find(a=>a.id===key)
 const isHome=!current&&!['archive','search','about'].includes(key)
 document.body.classList.toggle('home',isHome)
 document.title=(current?.title||(!isHome?key[0].toUpperCase()+key.slice(1):'Zachary Long'))+' | FengLong Photography'
 if(current)album(current)
 else if(key==='about')main.innerHTML=`<section class="bio"><img src="img/4.jpg" alt="Radha and Nilkanth walking down a New York City street"><div><h1>Zachary Long</h1><p>For years I photographed weddings as FengLong Photography. This archive brings together some of my favorite celebrations, from Atlanta to New York City.</p><p>I’ve retired from professional photography. These days I take my camera to games and my son’s band performances.</p><p><a href="https://zacharylong.com/">More about me ↗</a></p></div></section>`
 else if(!isHome)archive(key==='search')
 else home(categories.includes(key)?key:'All')
 if(key==='portfolio'||categories.includes(key))document.querySelector('#portfolio').scrollIntoView()
 else scrollTo(0,0)
}
window.addEventListener('hashchange',render)
render()
