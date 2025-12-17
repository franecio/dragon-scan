const STORAGE_KEY = 'mangas_db_v1'
let db = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')

const $ = id => document.getElementById(id)

function save(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(db)) }

function render(){
  const list = $('mangaList'); list.innerHTML = ''
  db.forEach((m)=>{
    const card = document.createElement('div'); card.className='card'
    const h = document.createElement('h3'); h.textContent = m.title
    const sub = document.createElement('small'); sub.textContent = `${m.chapters.length} capítulos`
    const row = document.createElement('div'); row.className='row'

    const addChap = document.createElement('button'); addChap.textContent='Adicionar capítulo'
    addChap.onclick = ()=> addChapter(m.id)

    const del = document.createElement('button'); del.textContent='Excluir'
    del.onclick = ()=>{ if(confirm('Excluir mangá?')){ db = db.filter(x=>x.id!==m.id); save(); render() }}

    row.append(addChap, del)
    card.append(h, sub, row)

    if(m.chapters.length){
      const ul = document.createElement('div'); ul.style.marginTop='8px'
      m.chapters.forEach((c,i)=>{
        const b = document.createElement('button'); b.textContent = c.title + ` (${c.pages.length}p)`;
        b.onclick = ()=> openReader(m.id,i)
        ul.appendChild(b)
      })
      card.appendChild(ul)
    }

    list.appendChild(card)
  })
}

function addManga(){
  const title = prompt('Título do mangá:')
  if(!title) return
  db.push({id:Date.now()+Math.random(), title, chapters:[]})
  save(); render()
}

function addChapter(mangaId){
  const input = $('pagesInput')
  input.onchange = async (e)=>{
    const files = Array.from(e.target.files)
    if(!files.length) return
    const pages = await Promise.all(files.map(f=>fileToDataURL(f)))
    const manga = db.find(m=>m.id===mangaId)
    const chapterTitle = `Capítulo ${manga.chapters.length+1}`
    manga.chapters.push({id:Date.now()+Math.random(), title:chapterTitle, pages})
    save(); render(); input.value = ''
  }
  input.click()
}

function fileToDataURL(file){
  return new Promise(res=>{
    const r = new FileReader(); r.onload = ()=>res(r.result); r.readAsDataURL(file)
  })
}

// Reader
let currentPages = []
let currentIndex = 0
function openReader(mangaId, chapterIdx){
  const manga = db.find(m=>m.id===mangaId)
  if(!manga) return
  currentPages = manga.chapters[chapterIdx].pages
  currentIndex = 0
  showPage()
  $('readerModal').classList.remove('hidden')
}

function showPage(){
  const img = $('readerImage')
  if(!currentPages.length){ img.src=''; $('pageInfo').textContent='Sem páginas' ; return }
  img.src = currentPages[currentIndex]
  $('pageInfo').textContent = `${currentIndex+1} / ${currentPages.length}`
}

function nextPage(){ if(currentIndex < currentPages.length-1){ currentIndex++; showPage() }}
function prevPage(){ if(currentIndex>0){ currentIndex--; showPage() }}

function closeReader(){ $('readerModal').classList.add('hidden'); currentPages = []; currentIndex = 0 }

// import/export
function exportJSON(){
  const blob = new Blob([JSON.stringify(db, null, 2)],{type:'application/json'})
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a'); a.href = url; a.download='mangas.json'; a.click()
  URL.revokeObjectURL(url)
}

function importJSONFile(){
  const f = $('importFile')
  f.onchange = e =>{
    const file = e.target.files[0]; if(!file) return
    const r = new FileReader(); r.onload = ()=>{
      try{ const parsed = JSON.parse(r.result); if(Array.isArray(parsed)){ db = parsed; save(); render(); alert('Importado') } else alert('JSON inválido') }
      catch(err){ alert('Erro ao importar') }
    }
    r.readAsText(file)
  }
  f.click()
}

// Event listeners
window.addEventListener('load', ()=>{
  render()
  $('newMangaBtn').onclick = addManga
  $('exportBtn').onclick = exportJSON
  $('importBtn').onclick = importJSONFile
  $('closeReader').onclick = closeReader
  $('nextPage').onclick = nextPage
  $('prevPage').onclick = prevPage

  document.addEventListener('keydown', e=>{
    if(e.key==='ArrowRight') nextPage()
    if(e.key==='ArrowLeft') prevPage()
    if(e.key==='Escape') closeReader()
  })
})
