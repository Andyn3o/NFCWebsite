const $ = id => document.getElementById(id)
const audio = document.querySelector('audio')
let songs = tracks, index = 0
const number = n => String(n).padStart(2,'0')
const time = t => Math.floor(t/60)+':'+number(Math.floor(t%60))
function update(){
  const active = !audio.paused
  $('play').ariaLabel = active ? '暫停' : '播放'
  $('icon').setAttribute('d',active?'M5 4h5v16H5zm9 0h5v16h-5z':'M6 3v18l15-9z')
  Array.from($('list').children).forEach((row,i)=>{
    row.setAttribute('aria-current',i===index)
    row.lastChild.innerHTML = i===index && active
      ? '<span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>播放中'
      : '▷'
  })
}
function progress(){
  const d = audio.duration
  $('seek').disabled = !Number.isFinite(d) || !d
  $('seek').value = audio.currentTime/d*100 || 0
  $('elapsed').textContent = time(audio.currentTime)
  $('duration').textContent = Number.isFinite(d)?time(d):'–:––'
}
function toggle(){
  $('status').textContent=''
  if(!audio.paused) return audio.pause()
  audio.play().catch(e=>{
    if(e.name!=='AbortError') $('status').textContent='無法播放這首歌，請確認音檔或切換歌曲。'
  })
}
const slides = $('slides')
$('coverTab').onclick = () => slides.scrollTo({left:0})
$('lyricsTab').onclick = () => slides.scrollTo({left:slides.clientWidth})
slides.onscroll = () => {
  const open = slides.scrollLeft > slides.clientWidth / 2
  $('coverTab').setAttribute('aria-pressed', !open)
  $('lyricsTab').setAttribute('aria-pressed', open)
}
function showLyrics(track){
  const words = $('words')
  const lines = lyrics[track.song] || []
  words.replaceChildren()
  if(!lines.length) words.textContent = '尚未提供歌詞'
  for(const [ko, zh] of lines){
    const pair = document.createElement('p')
    const original = document.createElement('span')
    original.lang = 'ko'
    original.textContent = ko
    pair.append(original, zh)
    words.append(pair)
  }
  words.scrollTop = 0
}
function select(i,start=true){
  index=(i+songs.length)%songs.length
  showLyrics(songs[index])
  $('title').textContent=songs[index].title
  $('count').textContent='TRACK '+number(index+1)+' / '+number(songs.length)
  audio.pause()
  audio.src=songs[index].src
  progress()
  update()
  if(start) toggle()
}
function show(){
  $('empty').hidden=true
  $('player').hidden=false
  $('replace').hidden=!!tracks.length
  if(tracks.length) $('mode').textContent='共 '+songs.length+' 首'
  $('list').replaceChildren(...songs.map((song,i)=>{
    const b=document.createElement('button')
    b.className='row'
    b.innerHTML='<span class="num"></span><span></span><small></small>'
    b.firstChild.textContent=number(i+1)
    b.children[1].textContent=song.title
    b.onclick=()=>i===index?toggle():select(i)
    return b
  }))
  select(0,false)
}
$('choose').onclick=$('replace').onclick=()=>$('files').click()
$('files').onchange=event=>{
  const files=Array.from(event.target.files)
  if(!files.length)return
  event.target.value=''
  if(files.length>4){$('status').textContent='一次最多選取 4 首。';return}
  songs.forEach(s=>URL.revokeObjectURL(s.src))
  songs=files.map(f=>({title:f.name.replace(/\.[^.]+$/,''),src:URL.createObjectURL(f)}))
  $('status').textContent=''
  show()
}
$('seek').oninput=()=>audio.currentTime=audio.duration*$('seek').value/100
$('play').onclick=toggle
$('prev').onclick=()=>select(index-1)
$('next').onclick=()=>select(index+1)
audio.onended=()=>select(index+1,index+1<songs.length)
audio.onplay=audio.onpause=update
audio.ontimeupdate=audio.ondurationchange=progress
if(tracks.length) show()
