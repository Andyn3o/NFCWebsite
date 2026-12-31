(() => {
  const movie = $('movie')
  const stream = 'assets/videos/19990607/index.m3u8'
  const subtitles = movie.querySelector('track').track
  function syncCaptions(){
    const on = subtitles.mode === 'showing'
    $('captions').setAttribute('aria-pressed', on)
    $('captions').textContent = on ? '中文字幕 · 開' : '中文字幕 · 關'
  }
  movie.textTracks.addEventListener('change', syncCaptions)
  $('captions').onclick = () => {
    subtitles.mode = subtitles.mode === 'showing' ? 'disabled' : 'showing'
    syncCaptions()
  }
  syncCaptions()
  let initialized = false
  let hls
  function failed(){
    $('filmError').textContent = '影片載入失敗，請檢查網路後再點一次「影片」。'
    hls?.destroy()
    initialized = false
  }
  function loadMovie(){
    if(initialized) return
    initialized = true
    $('filmError').textContent = ''
    if(movie.canPlayType('application/vnd.apple.mpegurl')){
      movie.onerror = failed
      movie.src = stream
      return
    }
    function attach(){
      if(!window.Hls?.isSupported()) return failed()
      hls = new Hls({maxBufferLength:15})
      hls.on(Hls.Events.ERROR, (_, data) => { if(data.fatal) failed() })
      hls.loadSource(stream)
      hls.attachMedia(movie)
    }
    if(window.Hls) return attach()
    const script = document.createElement('script')
    script.src = 'scripts/vendor/hls.min.js'
    script.onload = attach
    script.onerror = failed
    document.head.append(script)
  }
  function switchMode(video){
    if(video){
      audio.pause()
      loadMovie()
    } else movie.pause()
    $('music').hidden = video
    document.querySelector('footer').hidden = video
    $('film').hidden = !video
    $('musicTab').setAttribute('aria-pressed', !video)
    $('filmTab').setAttribute('aria-pressed', video)
  }
  movie.addEventListener('play', () => audio.pause())
  audio.addEventListener('play', () => movie.pause())
  $('filmTab').onclick = () => switchMode(true)
  $('musicTab').onclick = () => switchMode(false)
})()
