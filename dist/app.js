const $ = (id) => document.getElementById(id),
  all = (q) => [...document.querySelectorAll(q)],
  clone = structuredClone
const icon = (name) => icons[name] || ''
for (const el of all('[i]'))
  el.insertAdjacentHTML('afterbegin', icon(el.getAttribute('i')))
for (const b of all('[data-close]'))
  b.onclick = () => b.closest('dialog').close()
$('how').onclick = () => $('guide').showModal()
function read(key) {
  try {
    return JSON.parse(localStorage.getItem('simple.' + key)) || []
  } catch {
    return []
  }
}
function write(key, value) {
  try {
    localStorage.setItem('simple.' + key, JSON.stringify(value))
    return true
  } catch {
    notice('Browser storage unavailable or full.')
    return false
  }
}
let timer
function notice(t) {
  const el = $('toast')
  ;(document.querySelector('dialog[open]') || document.body).append(el)
  el.textContent = t
  el.hidden = false
  clearTimeout(timer)
  timer = setTimeout(() => (el.hidden = true), 3300)
}
function btn(title, ic, fn) {
  const b = document.createElement('button')
  b.title = title
  b.setAttribute('aria-label', title)
  b.innerHTML = icon(ic)
  b.onclick = fn
  return b
}
function options(el, list) {
  el.replaceChildren(
    ...list.map((x) =>
      Array.isArray(x) ? new Option(x[0], x[1]) : new Option(x, x),
    ),
  )
}
const favorites = new Set(read('favorites')),
  kits = read('kits')
let base = 'sample',
  subject = 'Sola',
  cat = 'All mockups',
  liked = false,
  active,
  selected = 0,
  extras = [],
  pendingLogo = '',
  editingKit
const categories = [cat, 'Outdoor', 'Apparel', 'Packaging', 'Print', 'Digital']
function route() {
  const id = ['kits', 'campaign'].includes(location.hash.slice(1))
    ? location.hash.slice(1)
    : 'library'
  for (const s of all('section')) s.hidden = s.id !== id
  for (const a of all('nav a'))
    a.classList.toggle('active', a.hash === '#' + id)
  if (id === 'campaign') campaignView()
  window.scrollTo(0, 0)
}
window.addEventListener('hashchange', route)
function filter() {
  const q = $('query').value.trim().toLowerCase()
  for (const m of templates)
    m.card.hidden =
      (cat !== categories[0] && m.cat !== cat) ||
      (liked && !favorites.has(m.id)) ||
      ![m.name, m.cat, m.tags].join(' ').toLowerCase().includes(q)
  $('empty').hidden = templates.some((m) => !m.card.hidden)
  for (const b of $('categories').children)
    b.classList.toggle('active', b.textContent === cat)
  $('favorites').classList.toggle('active', liked)
  $('favorites').setAttribute('aria-pressed', liked)
}
for (const name of categories) {
  let b = document.createElement('button')
  b.textContent = name
  b.onclick = () => {
    cat = name
    filter()
  }
  $('categories').append(b)
}
$('query').oninput = filter
$('favorites').onclick = () => {
  liked = !liked
  filter()
}
function words(m, name, voice, keywords = '') {
  const clean = (s) => s.replace(/[^\p{L}\p{N}_]/gu, '').slice(0, 32)
  const tags = [
    ...keywords.split(/[\s,]+/),
    name,
    ...m.tags.split(' '),
    'graphicdesign',
    'branding',
  ]
    .map(clean)
    .filter(Boolean)
  return {
    copy: name + ' — ' + m.lines[voice],
    tags: [...new Set(tags)]
      .slice(0, 5)
      .map((t) => '#' + t)
      .join(' '),
  }
}
function caption(m) {
  m.captionEdited = false
  const r = words(
    m,
    m.topic.value.trim() || subject,
    m.tone.selectedIndex,
    m.keywords,
  )
  m.copy.value = r.copy
  m.tagsEl.value = r.tags
}
async function copy(el) {
  try {
    await navigator.clipboard.writeText(el.value)
    notice('Copied')
  } catch {
    el.select()
    notice('Text selected. Use Copy on your device.')
  }
}
function card(m) {
  const el = (m.card = document.createElement('article'))
  el.innerHTML =
    '<figure><canvas aria-label="' +
    m.name +
    '"></canvas></figure><div class=between><b>' +
    m.name +
    '</b><button>' +
    icon('sliders-horizontal') +
    'Edit</button></div><details><summary>' +
    icon('sparkles') +
    'Caption & tags' +
    icon('chevron-down') +
    '</summary><div class=copy><label>Brand or topic<input maxlength=60></label><label>Voice<select></select></label><div class=between>Caption<button>Copy</button></div><textarea rows=3 aria-label="Caption"></textarea><div class=between>Suggested hashtags<button>Copy</button></div><textarea rows=2 aria-label="Hashtags"></textarea><small>Editable suggestions based on the scene and topic.</small></div></details>'
  const [edit, cc, ct] = el.querySelectorAll('button')
  const heart = btn('Favorite ' + m.name, 'heart', () => {
    if (favorites.has(m.id)) favorites.delete(m.id)
    else favorites.add(m.id)
    write('favorites', [...favorites])
    mark()
    filter()
  })
  function mark() {
    heart.classList.toggle('liked', favorites.has(m.id))
    heart.setAttribute('aria-pressed', favorites.has(m.id))
  }
  mark()
  el.querySelector('figure').append(heart)
  el.querySelector('.between').append(
    btn('Download ' + m.name + ' PNG', 'download', () => download(m, 'PNG')),
  )
  m.canvas = el.querySelector('canvas')
  if (!m.box) m.canvas.style.objectFit = 'contain'
  m.canvas.onclick = edit.onclick = () => openEditor(m)
  m.topic = el.querySelector('input')
  m.tone = el.querySelector('select')
  options(m.tone, voices)
  ;[m.copy, m.tagsEl] = el.querySelectorAll('textarea')
  m.topic.oninput = m.tone.onchange = () => caption(m)
  m.copy.oninput = m.tagsEl.oninput = () => (m.captionEdited = true)
  cc.onclick = () => copy(m.copy)
  ct.onclick = () => copy(m.tagsEl)
  $('gallery').append(el)
}
async function refresh(m) {
  try {
    await photo(m)
    paint(m, m.o, base, m.canvas, 820)
    if (m.batchCanvas && location.hash === '#campaign') batchPreview(m)
  } catch {
    notice('Could not load ' + m.name)
  }
}
function useDesign(id, name, kit = null) {
  base = id
  subject = name
  includeBase = true
  const img = id === 'sample' ? assets.get('#17382bfalse') : assets.get(id)
  $('thumb').src = id === 'sample' ? img.toDataURL() : img.src
  $('filename').textContent = name
  $('meta').textContent =
    id === 'sample' ? 'Sample artwork' : img.width + ' × ' + img.height + ' px'
  for (const m of templates) {
    m.o = initial(m, id === 'sample')
    m.undo = []
    m.redo = []
    if (kit) styleWith(m.o, kit)
    m.topic.value = name
    m.tone.selectedIndex = kit?.voice || 0
    m.keywords = kit?.keywords || ''
    caption(m)
    refresh(m)
  }
  if (kit) $('campaignKit').value = kit.id
  else $('campaignKit').value = ''
  if (location.hash === '#campaign') campaignView()
}
let serial = 0
async function decode(url) {
  const img = new Image()
  img.src = url
  await img.decode()
  if (img.width * img.height > 64000000)
    throw Error('Choose an image under 64 megapixels.')
  return img
}
async function register(f) {
  if (
    !['image/png', 'image/jpeg', 'image/webp'].includes(f.type) ||
    f.size > 40000000
  )
    throw Error('Choose a JPG, PNG or WebP up to 40 MB.')
  const url = URL.createObjectURL(f)
  try {
    const img = await decode(url),
      id = 'image' + ++serial
    assets.set(id, img)
    return id
  } catch (e) {
    URL.revokeObjectURL(url)
    throw Error('Could not read image. Try a smaller JPG, PNG or WebP.')
  }
}
function shortName(f) {
  return (
    f.name
      .replace(/\.[^.]+$/, '')
      .replace(/[_-]+/g, ' ')
      .trim()
      .slice(0, 60) || 'Design'
  )
}
function choose(fn, multi = false) {
  const input = $('file')
  input.value = ''
  input.multiple = multi
  input.onchange = async () => {
    if (input.files.length)
      try {
        await fn([...input.files])
      } catch (e) {
        notice(e.message)
      }
  }
  input.click()
}
async function replace([f]) {
  const id = await register(f)
  useDesign(id, shortName(f))
  cat = categories[0]
  liked = false
  $('query').value = ''
  filter()
  location.hash = 'library'
}
$('upload').onclick = $('change').onclick = () => choose(replace)
window.ondragover = (e) => {
  e.preventDefault()
  if (!document.querySelector('dialog[open]')) $('drop').hidden = false
}
window.ondragleave = (e) => {
  if (!e.relatedTarget) $('drop').hidden = true
}
window.ondrop = async (e) => {
  e.preventDefault()
  $('drop').hidden = true
  const files = [...e.dataTransfer.files]
  if (!files.length) return
  try {
    if ($('editor').open) return await addLayerImage(files)
    if (document.querySelector('dialog[open]')) return
    if (location.hash === '#campaign') return await addDesigns(files)
    await replace(files)
    if (files.length > 1) {
      await addDesigns(files.slice(1))
      location.hash = 'campaign'
    }
  } catch (err) {
    notice(err.message)
  }
}
function safe(str) {
  return str.replace(/[^\p{L}\p{N}._-]+/gu, '-').slice(0, 65) || 'design'
}
function save(blob, name) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 60000)
}
async function renderFile(m, o, id, type) {
  await photo(m)
  const c = document.createElement('canvas')
  paint(m, o, id, c, 4096)
  const blob = await new Promise((r) =>
    c.toBlob(r, type === 'PNG' ? 'image/png' : 'image/jpeg', 0.97),
  )
  c.width = 1
  if (!blob)
    throw Error('Cannot encode this image. Try JPEG or free device memory.')
  return blob
}
async function download(m, type) {
  try {
    const name = safe(subject) + '-' + m.id + (type === 'PNG' ? '.png' : '.jpg')
    notice('Rendering 4K image…')
    save(await renderFile(m, clone(m.o), base, type), name)
    notice('Image ready')
  } catch (e) {
    notice(e.message)
  }
}
// Each scene owns an independent history. Image data is shared by reference ID.
const ranges = [
  ['scale', 'Scale', 1, 500],
  ['x', 'Horizontal', -100, 100],
  ['y', 'Vertical', -100, 100],
  ['rotation', 'Rotate', -180, 180],
  ['opacity', 'Opacity', 0, 100],
]
function layerNow() {
  return active.o.layers[selected]
}
function checkpoint() {
  const m = active
  m.undo.push(clone(m.o))
  if (m.undo.length > 50) m.undo.shift()
  m.redo = []
}
function change(fn) {
  checkpoint()
  fn()
  controls()
}
function historyStep(a, b) {
  const m = active
  if (!m[a].length) return
  m[b].push(m.o)
  m.o = m[a].pop()
  selected = Math.min(selected, m.o.layers.length - 1)
  controls()
}
$('undo').onclick = () => historyStep('undo', 'redo')
$('redo').onclick = () => historyStep('redo', 'undo')
function preview() {
  const m = active,
    o = m.o
  paint(m, o, base, $('preview'), 1350)
  $('status').textContent =
    dimensions(o.ratio).join(' × ') +
    ' px · ' +
    (area(m, o).cut
      ? 'Output crops the scene surface'
      : 'Drag to position the selected layer')
  $('undo').disabled = !m.undo.length
  $('redo').disabled = !m.redo.length
}
function continuous(el, fn) {
  let started = false
  el.oninput = () => {
    if (!started) {
      checkpoint()
      started = true
    }
    fn()
    preview()
  }
  el.onchange = el.onblur = () => (started = false)
}
for (const [k, name, min, max] of ranges) {
  const label = document.createElement('label')
  label.innerHTML =
    name +
    ' <output></output><input type=range id="' +
    k +
    '" min="' +
    min +
    '" max="' +
    max +
    '">'
  $('ranges').append(label)
  continuous($(k), () => {
    layerNow()[k] = +$(k).value
    outputs()
  })
}
function outputs() {
  for (const [k] of ranges)
    $(k).previousElementSibling.textContent =
      Math.round(layerNow()[k]) + (k === 'rotation' ? '°' : '%')
}
function controls() {
  const m = active,
    o = m.o,
    l = layerNow()
  $('layers').replaceChildren()
  o.layers.forEach((a, i) => {
    const row = document.createElement('div')
    row.className = 'row' + (selected === i ? ' active' : '')
    const name =
      a.src === 'base'
        ? 'Artwork'
        : a.src === 'text'
          ? 'Text ' + (i + 1)
          : 'Image ' + (i + 1)
    const select = btn(name, '', () => {
      selected = i
      controls()
    })
    select.textContent = name + (a.hidden ? ' · Hidden' : '')
    row.append(
      select,
      btn(a.hidden ? 'Show' : 'Hide', 'eye', () =>
        change(() => (a.hidden = !a.hidden)),
      ),
    )
    for (const d of [1, -1]) {
      const b = btn(
        d > 0 ? 'Bring forward' : 'Send backward',
        d > 0 ? 'arrow-up' : 'arrow-down',
        () =>
          change(() => {
            o.layers.splice(i, 1)
            o.layers.splice(i + d, 0, a)
            selected = i + d
          }),
      )
      b.disabled = i + d < 0 || i + d >= o.layers.length
      row.append(b)
    }
    if (a.src !== 'base')
      row.append(
        btn('Delete layer', 'trash-2', () =>
          change(() => {
            o.layers.splice(i, 1)
            selected = 0
          }),
        ),
      )
    $('layers').prepend(row)
  })
  $('layerTools').replaceChildren()
  if (l.src === 'text') {
    $('layerTools').innerHTML =
      '<textarea id=letter aria-label="Text content" maxlength=500></textarea><label>Typeface<select id=typeface></select></label><label>Text color<input id=textColor type=color></label><div class=row id=chips></div>'
    $('letter').value = l.text
    options($('typeface'), fonts)
    $('typeface').value = l.font
    $('textColor').value = l.ink
    continuous($('letter'), () => (l.text = $('letter').value))
    continuous($('textColor'), () => (l.ink = $('textColor').value))
    $('typeface').onchange = () => change(() => (l.font = $('typeface').value))
    if (o.brand)
      for (const color of [o.brand.ink, o.brand.accent, o.brand.paper]) {
        const sw = btn(color, '', () => change(() => (l.ink = color)))
        sw.style.background = color
        $('chips').append(sw)
      }
  }
  for (const [k, , , max] of ranges) {
    $(k).max = Math.max(max, Math.ceil(l[k]))
    $(k).value = l[k]
  }
  outputs()
  $('fill').disabled = $('fit').disabled = l.src === 'text'
  $('surface').value = o.color
  $('natural').checked = o.natural
  $('light').selectedIndex = o.light
  $('ratio').value = ratios.some((r) => r[1] === o.ratio) ? o.ratio : 'custom'
  $('custom').hidden = $('ratio').value !== 'custom'
  ;[$('rw').value, $('rh').value] = dimensions(o.ratio)
  $('applyKit').value = o.brand?.id || ''
  preview()
}
async function openEditor(m) {
  try {
    await photo(m)
  } catch {
    return notice('Scene unavailable')
  }
  active = m
  selected = m.o.layers.findIndex((l) => l.src === 'base')
  $('sceneName').textContent = m.name
  controls()
  $('editor').showModal()
  document.querySelector('aside').scrollTop = 0
}
$('back').onclick = () => $('editor').close()
$('editor').onclose = () => {
  refresh(active)
  active = null
}
$('export').onclick = () => download(active, $('format').value)
function addLayer(l) {
  change(() => (selected = active.o.layers.push(l) - 1))
}
$('addText').onclick = () => {
  const k = active.o.brand
  addLayer({
    ...layer('text', 10),
    text: 'Your text',
    font: k?.font || fonts[0],
    ink: k?.ink || '#161616',
  })
  $('letter').focus()
  $('letter').select()
}
async function addLayerImage([f]) {
  const m = active,
    id = await register(f)
  if (active && active === m) addLayer(layer(id, 50))
}
$('addImage').onclick = () => choose(addLayerImage)
$('reset').onclick = () =>
  change(() => {
    const l = layerNow()
    Object.assign(l, layer(l.src, l.src === 'text' ? 10 : 100))
  })
$('center').onclick = () =>
  change(() => {
    layerNow().x = layerNow().y = 0
  })
for (const id of ['fit', 'fill'])
  $(id).onclick = () =>
    change(() => {
      const o = active.o,
        l = layerNow(),
        a = resolve(active, o, l, base),
        { w, v } = area(active, o),
        r = (w * a.height) / (v * a.width)
      Object.assign(l, {
        x: 0,
        y: 0,
        rotation: 0,
        scale:
          id === 'fit'
            ? active.id === 'sign'
              ? 100 / Math.hypot(1, Math.min(r, 1 / r))
              : 100
            : Math.max(r, 1 / r) * 100,
      })
    })
continuous($('surface'), () => {
  active.o.color = $('surface').value
  active.o.natural = $('natural').checked = false
})
$('natural').onchange = () =>
  change(() => (active.o.natural = $('natural').checked))
$('light').onchange = () =>
  change(() => (active.o.light = $('light').selectedIndex))
options($('ratio'), [...ratios, ['Custom', 'custom']])
$('ratio').onchange = () => {
  if ($('ratio').value === 'custom') $('custom').hidden = false
  else change(() => (active.o.ratio = +$('ratio').value))
}
for (const id of ['rw', 'rh'])
  $(id).onchange = () => {
    const ratio = $('rw').value / $('rh').value
    if (!(
      $('rw').value > 0 &&
      $('rh').value > 0 &&
      ratio >= 0.05 &&
      ratio <= 20
    )) {
      notice('Choose a ratio between 1:20 and 20:1.')
      controls()
      return
    }
    checkpoint()
    active.o.ratio = ratio
    preview()
  }
let drag
const canvas = $('preview')
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId)
  const l = layerNow()
  drag = { x: e.clientX, y: e.clientY, left: l.x, top: l.y, started: false }
}
canvas.onpointermove = (e) => {
  if (!drag) return
  if (!drag.started) {
    checkpoint()
    drag.started = true
  }
  const bounds = canvas.getBoundingClientRect(),
    { W, h, w, v } = area(active, active.o),
    factor = Math.min(bounds.width / W, bounds.height / h),
    b = { width: factor * W, height: factor * h }
  for (const [k, n] of [
    ['x', drag.left + ((e.clientX - drag.x) * 100 * W) / (w * b.width)],
    ['y', drag.top + ((e.clientY - drag.y) * 100 * h) / (v * b.height)],
  ]) {
    layerNow()[k] = Math.max(-100, Math.min(100, n))
    $(k).value = layerNow()[k]
  }
  outputs()
  preview()
}
canvas.onlostpointercapture =
  canvas.onpointercancel =
  canvas.onpointerup =
    () => (drag = null)
window.addEventListener('keydown', (e) => {
  if (
    !$('editor').open ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)
  )
    return
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault()
    $(e.shiftKey ? 'redo' : 'undo').click()
  }
})
// Kits are small enough for localStorage. The original uploads stay in memory.
options($('font'), fonts)
options($('voice'), voices)
function styleWith(o, k) {
  const { logo, ...style } = k
  o.brand = style
  o.natural = false
  o.color = k.paper
  for (const l of o.layers)
    if (l.src === 'text') {
      l.font = k.font
      l.ink = k.ink
    }
}
$('applyKit').onchange = () => {
  const k = kits.find((k) => k.id === $('applyKit').value)
  change(() => {
    if (k) styleWith(active.o, k)
    else {
      delete active.o.brand
      active.o.natural = true
    }
  })
}
function kitView() {
  $('kitList').replaceChildren()
  $('noKit').hidden = !!kits.length
  const saved = $('campaignKit').value
  for (const id of ['campaignKit', 'applyKit'])
    options($(id), [
      [id === 'campaignKit' ? 'Use scene edits' : 'No kit', ''],
      ...kits.map((k) => [k.name, k.id]),
    ])
  if (kits.some((k) => k.id === saved)) $('campaignKit').value = saved
  for (const k of kits) {
    const el = document.createElement('div')
    el.className = 'panel'
    el.innerHTML =
      '<div class=between><h2></h2></div><div class=row></div><p></p><div class=row></div>'
    const title = el.querySelector('h2')
    title.textContent = k.name
    title.style.fontFamily = k.font
    if (k.logo) {
      const im = new Image()
      im.src = k.logo
      im.className = 'mini'
      el.firstChild.append(im)
    }
    for (const c of [k.paper, k.ink, k.accent]) {
      let sw = document.createElement('span')
      sw.className = 'swatch'
      sw.title = c
      sw.style.background = c
      el.children[1].append(sw)
    }
    el.querySelector('p').textContent =
      k.font + ' · ' + voices[k.voice] + ' ' + k.keywords
    const use = btn('Use kit', '', async () => {
      let id = base
      if (k.logo) {
        id = 'kit' + k.id
        assets.set(id, await decode(k.logo))
      }
      useDesign(id, k.name, k)
      location.hash = 'library'
    })
    use.textContent = k.logo ? 'Use logo & kit' : 'Apply to design'
    el.lastChild.append(
      use,
      btn('Edit kit', 'pencil', () => editKit(k)),
      btn('Delete kit', 'trash-2', () => {
        if (!confirm('Delete this saved kit?')) return
        const next = kits.filter((a) => a !== k)
        if (write('kits', next)) {
          kits.splice(kits.indexOf(k), 1)
          kitView()
        }
      }),
    )
    $('kitList').append(el)
  }
}
function editKit(k) {
  editingKit = k
  pendingLogo = k?.logo || ''
  $('logoImg').hidden = !pendingLogo
  $('logoImg').src = pendingLogo
  $('brand').value = k?.name || ''
  $('font').value = k?.font || fonts[0]
  $('voice').selectedIndex = k?.voice || 0
  $('paper').value = k?.paper || '#f4ecdd'
  $('accent').value = k?.accent || '#ff5a25'
  $('ink').value = k?.ink || '#153f30'
  $('keywords').value = k?.keywords || ''
  $('kit').showModal()
}
$('newKit').onclick = () => editKit()
$('logo').onclick = () =>
  choose(async ([f]) => {
    const id = await register(f),
      a = assets.get(id),
      c = document.createElement('canvas')
    ;[c.width, c.height] = dimensions(
      a.width / a.height,
      Math.min(1600, Math.max(a.width, a.height)),
    )
    c.getContext('2d').drawImage(a, 0, 0, c.width, c.height)
    pendingLogo = c.toDataURL()
    $('logoImg').hidden = false
    $('logoImg').src = pendingLogo
  })
$('kitForm').onsubmit = (e) => {
  e.preventDefault()
  const name = $('brand').value.trim()
  if (!name) return notice('Enter a brand name.')
  const k = {
    id: editingKit?.id || String(Date.now()),
    name,
    logo: pendingLogo,
    voice: $('voice').selectedIndex,
  }
  for (const key of ['paper', 'ink', 'accent', 'font', 'keywords'])
    k[key] = $(key).value
  const next = editingKit
    ? kits.map((a) => (a === editingKit ? k : a))
    : [...kits, k]
  if (write('kits', next)) {
    kits.splice(0, kits.length, ...next)
    kitView()
    $('kit').close()
  }
}
// Batch settings are applied to copies of the editor state.
options($('batchRatio'), [['Each scene’s ratio', ''], ...ratios])
let includeBase = true,
  cancelled = false
function batchPreview(m) {
  const o = clone(m.o),
    k = kits.find((k) => k.id === $('campaignKit').value)
  if (k) styleWith(o, k)
  if ($('batchRatio').value) o.ratio = +$('batchRatio').value
  const id = includeBase ? base : extras.find((d) => d.checked)?.id || base
  paint(m, o, id, m.batchCanvas, 350)
}
function updateBatch() {
  for (const m of templates)
    if (!m.box || photos.get(m.id)?.naturalWidth) batchPreview(m)
}
$('batchRatio').onchange = $('campaignKit').onchange = updateBatch
function campaignView() {
  $('inputs').replaceChildren()
  for (const d of [
    { id: base, name: subject, checked: includeBase, main: true },
    ...extras,
  ]) {
    const el = document.createElement('label'),
      box = document.createElement('input'),
      im = new Image()
    box.type = 'checkbox'
    box.checked = d.checked
    box.onchange = () => {
      if (d.main) includeBase = box.checked
      else d.checked = box.checked
      count()
      updateBatch()
    }
    im.className = 'mini'
    im.src = d.main ? $('thumb').src : assets.get(d.id).src
    el.append(box, im, document.createTextNode(d.name))
    if (!d.main)
      el.append(
        btn('Remove design', 'x', (e) => {
          e.preventDefault()
          extras = extras.filter((a) => a !== d)
          campaignView()
        }),
      )
    $('inputs').append(el)
  }
  for (const m of templates) refresh(m)
  count()
}
async function addDesigns(files) {
  for (const f of files) {
    if (extras.length >= 9) {
      notice('Up to 10 designs per batch.')
      break
    }
    extras.push({ id: await register(f), name: shortName(f), checked: true })
    campaignView()
  }
}
$('addFiles').onclick = () => choose(addDesigns, true)
function count() {
  const n = templates.filter((m) => m.pick.checked).length,
    d = Number(includeBase) + extras.filter((a) => a.checked).length
  $('total').textContent =
    d +
    (d === 1 ? ' design × ' : ' designs × ') +
    n +
    (n === 1 ? ' scene · ' : ' scenes · ') +
    d * n +
    (d * n === 1 ? ' image' : ' images') +
    ' + captions'
  $('all').textContent = n === templates.length ? 'Clear all' : 'Select all'
  $('batch').disabled = !n || !d
}
$('all').onclick = () => {
  const b = templates.some((m) => !m.pick.checked)
  for (const m of templates) m.pick.checked = b
  count()
}
$('cancel').onclick = () => {
  cancelled = true
}
$('progress').oncancel = (e) => {
  e.preventDefault()
  cancelled = true
}
$('batch').onclick = async () => {
  const chosen = templates.filter((m) => m.pick.checked),
    designs = [
      ...(includeBase ? [{ id: base, name: subject, main: true }] : []),
      ...extras.filter((d) => d.checked),
    ]
  const kit = kits.find((k) => k.id === $('campaignKit').value),
    type = $('batchType').value
  const folder = safe($('campaignName').value),
    total = chosen.length * designs.length
  let i = 0,
    part = 1,
    entries = {},
    bytes = 0,
    text = ''
  function flush() {
    entries['captions.txt'] = fflate.strToU8(text)
    save(
      new Blob([fflate.zipSync(entries, { level: 0 })], {
        type: 'application/zip',
      }),
      folder + '-' + part + '.zip',
    )
    entries = {}
    bytes = 0
    text = ''
    part++
  }
  cancelled = false
  $('meter').max = total
  $('meter').value = 0
  $('progress').showModal()
  try {
    for (const d of designs)
      for (const m of chosen) {
        if (cancelled) return
        $('message').textContent =
          'Rendering ' + (i + 1) + ' of ' + total + ' · ' + m.name
        const o = clone(m.o)
        if (kit) styleWith(o, kit)
        if ($('batchRatio').value) o.ratio = +$('batchRatio').value
        const result = await renderFile(m, o, d.id, type)
        if (cancelled) return
        const path =
          String(++i).padStart(3, '0') +
          '-' +
          safe(d.name) +
          '-' +
          m.id +
          (type === 'PNG' ? '.png' : '.jpg')
        const r = kit
          ? words(m, kit.name, kit.voice, kit.keywords)
          : words(m, d.name, m.tone.selectedIndex, m.keywords)
        if (d.main && (!kit || m.captionEdited)) {
          r.copy = m.copy.value
          r.tags = m.tagsEl.value
        }
        entries[path] = new Uint8Array(await result.arrayBuffer())
        bytes += result.size
        text += path + '\n' + r.copy + '\n' + r.tags + '\n\n'
        $('meter').value = i
        if (bytes > 85000000 || i === total) flush()
        await new Promise((resolve) => setTimeout(resolve, 15))
      }
    notice(total + ' images in ' + (part - 1) + ' ZIP file(s).')
  } catch (e) {
    notice(e.message)
  } finally {
    $('progress').close()
  }
}
async function boot() {
  await prepare()
  templates.forEach((m, i) => {
    card(m)
    const el = document.createElement('label')
    el.innerHTML = '<input type=checkbox><canvas></canvas>' + m.name
    m.pick = el.firstChild
    m.pick.checked = i < 3
    m.pick.onchange = count
    m.batchCanvas = el.children[1]
    $('scenes').append(el)
  })
  kitView()
  useDesign('sample', 'Sola')
  filter()
  route()
}
const ready = boot().catch((e) => {
  console.error(e)
  notice('Could not load the studio. Reload to retry.')
})
