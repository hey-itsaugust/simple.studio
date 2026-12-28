// Surface coordinates are measured in a 500-unit-wide reference photo.
const templates = [
  [
    'sign',
    'Storefront sign',
    'Outdoor',
    [115, 44, 264, 273],
    '#153f30',
    'signage storefront',
    'Would you stop in if you saw this on your walk?',
    'Spot us around the corner.',
    'A street-level look at our new identity.',
  ],
  [
    'tee',
    'Oversized tee',
    'Apparel',
    [163, 69, 174, 190],
    '',
    'streetwear tshirtdesign',
    'Which color should we print next?',
    'Made for days off.',
    'A first look at the back print.',
  ],
  [
    'can',
    'Beverage can',
    'Packaging',
    [194, 50, 110, 275],
    '#fe621b',
    'packagingdesign drinkdesign',
    'What flavor would you put in this can?',
    'A little sunshine, chilled.',
    'A fresh look for the drinks aisle.',
  ],
  [
    'street',
    'Street poster',
    'Outdoor',
    [145.6, 31, 208, 272],
    '#e64125',
    'posterdesign printdesign',
    'What caught your eye first?',
    'Color for your commute.',
    'A new campaign on the street.',
  ],
  [
    'bag',
    'Canvas tote',
    'Apparel',
    [147, 125, 201, 184],
    '',
    'totebag merchdesign',
    'Books, groceries or beach essentials? What goes in yours?',
    'Our everyday carry.',
    'An identity made to travel.',
  ],
  [
    'cards',
    'Business cards',
    'Print',
    [76, 90, 344, 188],
    '#edddfe',
    'businesscards stationery',
    'What makes you keep a business card?',
    'A small introduction.',
    'A tactile first impression.',
  ],
  [
    'cosmetic',
    'Perfume label',
    'Packaging',
    [159, 136, 179, 170],
    '#f9ead4',
    'fragrance labeldesign',
    'What notes do you imagine from this label?',
    'A signature in glass.',
    'The details behind our fragrance concept.',
  ],
  [
    'bill',
    'City billboard',
    'Outdoor',
    [64.6, 75.4, 370.5, 143.1],
    '#213ab4',
    'billboard advertising',
    'Which city should see this next?',
    'Look up.',
    'Our latest campaign at skyline scale.',
  ],
  [
    'phone',
    'Phone screen',
    'Digital',
    [170, 13, 159, 335],
    '#eed659',
    'mobilefirst storydesign',
    'Would you stop scrolling for this?',
    'Small screen, big mood.',
    'The mobile edition.',
  ],
  [
    'wall',
    'Lobby identity',
    'Outdoor',
    [125, 89, 229, 182],
    '',
    'interiordesign brandidentity',
    'What does this space make you feel?',
    'Welcome in.',
    'A first look inside our space.',
  ],
  [
    'box',
    'Product box',
    'Packaging',
    [166, 46, 167.5, 281],
    '#fde2cf',
    'packagingdesign unboxing',
    'Can you guess what is inside?',
    'Ready for the shelf.',
    'The packaging concept, up close.',
  ],
  [
    'laptop',
    'Laptop display',
    'Digital',
    [90, 74, 320, 191],
    '#e0e7cf',
    'webdesign desktop',
    'Where would you click first?',
    'From our desk to yours.',
    'A preview of the desktop experience.',
  ],
  [
    'post',
    'Social square',
    'Digital',
    null,
    '#f86129',
    'socialdesign instadesign',
    'What stands out at first glance?',
    'A closer look.',
    'The latest from the studio.',
  ],
  [
    'story',
    'Vertical story',
    'Digital',
    null,
    '#193f31',
    'stories socialmedia',
    'What should we share next?',
    'Today in the studio.',
    'A new chapter in our visual story.',
  ],
  [
    'spot',
    'Studio spotlight',
    'Digital',
    null,
    '#ffc477',
    'productphotography productdesign',
    'Which detail deserves a close-up?',
    'In the spotlight.',
    'Our latest concept in studio light.',
  ],
  [
    'banner',
    'Wide banner',
    'Digital',
    null,
    '#c6d7f5',
    'bannerdesign marketing',
    'Where would you put this banner?',
    'In full view.',
    'Our new campaign in widescreen.',
  ],
].map(([id, name, cat, box, color, tags, ...lines]) => ({
  id,
  name,
  cat,
  box,
  color,
  tags,
  lines,
}))
const fonts = ['Inter', 'Space Grotesk', 'Playfair Display', 'Bebas Neue'],
  voices = ['Conversational', 'Minimal', 'Editorial']
const assets = new Map(),
  photos = new Map()
const ratios = [
  ['4:3 · Landscape', 4 / 3],
  ['1:1 · Square', 1],
  ['4:5 · Portrait', 0.8],
  ['9:16 · Story', 9 / 16],
  ['16:9 · Wide', 16 / 9],
  ['3:2 · Print', 1.5],
  ['1.91:1 · Banner', 1.91],
]
const dimensions = (r, n = 4096) => [
  Math.max(1, Math.round(n * Math.min(1, r))),
  Math.max(1, Math.round(n / Math.max(1, r))),
]
function layer(src = 'base', scale = 100) {
  return { src, scale, x: 0, y: 0, rotation: 0, opacity: 100, hidden: false }
}
function initial(m, sample) {
  return {
    ratio: { post: 1, spot: 0.8, story: 9 / 16, banner: 1.91 }[m.id] || 4 / 3,
    light: 0,
    natural: !m.color || (!sample && !!m.box),
    color: m.color || '#ffffff',
    layers: [
      layer(
        'base',
        sample
          ? { sign: 65, tee: 89, bag: 83, can: 85, bill: 84, wall: 91 }[m.id] ||
              69
          : m.id === 'sign'
            ? 70
            : 100,
      ),
    ],
  }
}
function sampleLogo(color, wide) {
  const c = document.createElement('canvas')
  c.width = wide ? 2600 : 1600
  c.height = wide ? 750 : 1600
  const g = c.getContext('2d')
  g.fillStyle = color
  g.save()
  g.translate(wide ? 370 : 800, wide ? 375 : 446)
  for (let i = 0; i < 20; i++) {
    g.rotate(Math.PI / 10)
    g.beginPath()
    g.ellipse(
      0,
      wide ? -210 : -256,
      wide ? 31 : 38,
      wide ? 146 : 171,
      0.28,
      0,
      Math.PI * 2,
    )
    g.fill()
  }
  g.restore()
  g.textAlign = 'center'
  g.font = '700 ' + (wide ? 835 : 775) + 'px "Space Grotesk"'
  g.letterSpacing = wide ? '-72px' : '-65px'
  const x = wide ? 1620 : 784,
    y = wide ? 650 : 1410
  g.fillText('Sola', x, y, wide ? 1630 : 1390)
  g.font = '500 104px Inter'
  g.letterSpacing = '0px'
  g.fillText('®', wide ? 2520 : 1520, wide ? 162 : 966)
  if (!wide) {
    g.font = '600 58px Inter'
    g.letterSpacing = '16px'
    g.fillText('SUN COLLECTION', 807, 1564)
  }
  return c
}
async function prepare() {
  await Promise.all(
    fonts.map((f) => document.fonts.load('400 32px "' + f + '"')),
  )
  for (const color of ['#fff5dd', '#17382b', '#b72c19'])
    for (const wide of [true, false])
      assets.set(color + wide, sampleLogo(color, wide))
}
function photo(m) {
  if (!m.box) return Promise.resolve()
  if (!photos.has(m.id)) {
    const im = new Image()
    im.src = m.id + '.jpg'
    photos.set(m.id, im)
  }
  return photos.get(m.id).decode()
}
function area(m, o) {
  const r = o.ratio,
    H = m.id === 'bill' ? 1000 / 3 : 375,
    W = Math.min(500, H * r),
    h = W / r,
    ox = (500 - W) / 2,
    oy = (H - h) / 2
  const [x, y, w, v] = m.box || [ox, oy, W, h]
  return {
    H,
    W,
    h,
    ox,
    oy,
    x,
    y,
    w,
    v,
    cut:
      x < ox - 0.01 ||
      y < oy - 0.01 ||
      x + w > ox + W + 0.01 ||
      y + v > oy + h + 0.01,
  }
}
function resolve(m, o, l, base) {
  const src = l.src === 'base' ? base : l.src
  if (src !== 'sample') return assets.get(src)
  const { w, v } = area(m, o)
  const bright =
    o.natural ||
    0.3 * parseInt(o.color.slice(1, 3), 16) +
      0.59 * parseInt(o.color.slice(3, 5), 16) +
      0.11 * parseInt(o.color.slice(5), 16) >
      156
  return assets.get(
    (bright ? (m.id === 'tee' ? '#b72c19' : '#17382b') : '#fff5dd') +
      (w / v > 1.48),
  )
}
function paint(m, o, base, c, n) {
  const { H, W, h, ox, oy, x, y, w, v } = area(m, o),
    [cw, ch] = dimensions(o.ratio, n)
  c.width = cw
  c.height = ch
  const g = c.getContext('2d')
  g.imageSmoothingQuality = 'high'
  g.setTransform(cw / W, 0, 0, ch / h, (-ox * cw) / W, (-oy * ch) / h)
  if (m.box) g.drawImage(photos.get(m.id), 0, 0, 500, H)
  else {
    g.fillStyle = '#fff'
    g.fillRect(0, 0, 500, H)
  }
  g.save()
  g.beginPath()
  if (m.id === 'sign')
    g.ellipse(x + w / 2, y + v / 2, w / 2, v / 2, 0, 0, 2 * Math.PI)
  else g.roundRect(x, y, w, v, m.id === 'phone' ? 19 : m.id === 'can' ? 5 : 0)
  g.clip()
  const textured = m.box && !['phone', 'laptop', 'bill'].includes(m.id)
  if (!o.natural) {
    g.fillStyle = o.color
    if (textured) g.globalCompositeOperation = 'multiply'
    g.fillRect(x, y, w, v)
    g.globalCompositeOperation = 'source-over'
  } else if (textured) g.globalCompositeOperation = 'multiply'
  if (m.id === 'spot') {
    const glow = g.createRadialGradient(
      x + 0.32 * w,
      y + 0.25 * v,
      1,
      x + 0.48 * w,
      y + 0.52 * v,
      w * 0.85,
    )
    glow.addColorStop(0, '#ffffff99')
    glow.addColorStop(0.55, '#ffffff00')
    glow.addColorStop(1, '#230e334d')
    g.fillStyle = glow
    g.fillRect(x, y, w, v)
  }
  for (const l of o.layers) {
    if (l.hidden) continue
    g.save()
    g.globalAlpha = l.opacity / 100
    g.translate(x + w * (0.5 + l.x / 100), y + v * (0.5 + l.y / 100))
    g.rotate((l.rotation * Math.PI) / 180)
    if (l.src === 'text') {
      const size = (Math.min(w, v) * l.scale) / 100
      g.font = '700 ' + size + 'px "' + l.font + '"'
      g.fillStyle = l.ink
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      const lines = l.text.split('\n')
      lines.forEach((t, i) =>
        g.fillText(t, 0, (i - (lines.length - 1) / 2) * size * 1.12),
      )
    } else {
      const a = resolve(m, o, l, base),
        sc = (Math.min(w / a.width, v / a.height) * l.scale) / 100
      if (m.id === 'spot') {
        g.shadowColor = '#24112c55'
        g.shadowBlur = cw * 0.03
        g.shadowOffsetY = cw * 0.035
      }
      g.drawImage(
        a,
        (-a.width * sc) / 2,
        (-a.height * sc) / 2,
        a.width * sc,
        a.height * sc,
      )
    }
    g.restore()
  }
  if (m.id === 'can') {
    g.globalCompositeOperation = 'source-over'
    const shine = g.createLinearGradient(x, 0, x + w, 0)
    ;['#15142a50', '#ffffff04', '#ffffff1c', '#12152b04', '#15193242'].forEach(
      (c, i) => shine.addColorStop(i / 4, c),
    )
    g.fillStyle = shine
    g.fillRect(x, y, w, v)
  }
  g.restore()
  g.resetTransform()
  if (o.light > 0) {
    g.filter = [
      'none',
      'sepia(.24) saturate(1.23)',
      'hue-rotate(12deg) saturate(.85)',
      'grayscale(1)',
      'contrast(1.28)',
    ][o.light]
    g.drawImage(c, 0, 0)
    g.filter = 'none'
    if (o.light === 2) {
      g.fillStyle = '#398cff26'
      g.fillRect(0, 0, cw, ch)
    }
  }
}
