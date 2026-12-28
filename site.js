const $ = (selector) => document.querySelector(selector)
const ocean = $('.ocean')
const canvas = $('#water')
const school = $('#school')
const motion = $('.motion')
const feed = $('#feed')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const narrow = matchMedia('(max-width:720px)')
const icons = {
  wrench:
    'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z',
  shield:
    'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z M9 12l2 2 4-4',
  eye: 'M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0 M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
  bug: 'M12 20v-9 M14 7a4 4 0 0 1 4 4v3a6 6 0 0 1-12 0v-3a4 4 0 0 1 4-4z M14.12 3.88 16 2 M21 21a4 4 0 0 0-3.81-4 M21 5a4 4 0 0 1-3.55 3.97 M22 13h-4 M3 21a4 4 0 0 1 3.81-4 M3 5a4 4 0 0 0 3.55 3.97 M6 13H2 M8 2l1.88 1.88 M9 7.13V6a3 3 0 1 1 6 0v1.13',
  question:
    'M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719 M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3 M12 17h.01',
  check: 'M20 6 9 17l-5-5',
}
const tooltip = document.createElement('div')
tooltip.className = 'tooltip'
tooltip.hidden = true
ocean.append(tooltip)

// Keep the center open for the headline. On phones the school swims above and below it.
const tasks = [
  ['wrench', 'Build', 'Shipping options', '#85eaff', 0.11, 0.45, 135, 1, 0.16, 0.2, 'long'],
  ['question', 'Question', 'Show a delivery range?', '#ffda88', 0.899, 0.428, 108, -1, 0.82, 0.185],
  ['shield', 'Verify', 'Check payment methods', '#69f5bf', 0.735, 0.705, 108, -1, 0.72, 0.728],
  ['eye', 'Review', 'Saved cards', '#ffb674', 0.305, 0.687, 94, 1, 0.255, 0.723, 'tall'],
  ['bug', 'Fixes', 'Cart totals', '#ff829f', 0.78, 0.205, 76, -1, 0.51, 0.166],
  ['check', 'Done', 'Address form', '#88dbcc', 0.214, 0.236, 62, 1],
]
let w,
  h,
  clock = 0,
  previous = 0,
  frame = 0,
  visible = true,
  paused = reduce.matches,
  mode = 'glow'
let active = null,
  food = null
const fish = tasks.map(([icon, stage, title, color, x, y, size, dir, mx, my, kind], i) => {
  const el = document.createElement('button')
  el.className = 'fish'
  el.type = 'button'
  el.setAttribute('aria-label', stage + ' · ' + title)
  el.style.setProperty('--light', color + '92')
  el.style.setProperty('--halo', color + '68')
  const fin =
    kind === 'long'
      ? 'M-15 -15 -7 -30 10 -16'
      : kind === 'tall'
        ? 'M-19 -13Q0 -58 13 -19 M-18 13Q0 56 12 18'
        : ''
  const stretch = kind === 'long' ? 0.81 : kind === 'tall' ? 1.18 : 1
  el.innerHTML =
    '<svg viewBox="-58 -39 116 78" aria-hidden="true">' +
    '<g class="body" stroke-width="2.9" transform="scale(' +
    dir +
    ' ' +
    stretch +
    ')">' +
    '<path class="tail" d="M-27 0 -54 -21Q-44 0 -54 21Z"/>' +
    '<path d="' +
    fin +
    '"/><path d="M49 0C34 -28 -16 -28 -29 0C-16 28 34 28 49 0Z"/>' +
    '<circle cx="36" cy="-5" r="2.8" stroke="none"/></g>' +
    '<path transform="translate(' +
    (6 * dir - 13) +
    ',-13) scale(1.08)" d="' +
    icons[icon] +
    '" stroke-width="2.2"/></svg>'
  const f = {
    el,
    icon,
    stage,
    title,
    color,
    x,
    y,
    size,
    dir,
    mx,
    my,
    i,
    px: 0,
    py: 0,
    tail: el.querySelector('.tail'),
  }
  el.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') show(f)
  })
  el.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse' && document.activeElement !== el) hide(f)
  })
  el.addEventListener('focus', () => show(f))
  el.addEventListener('blur', () => hide(f))
  el.addEventListener('click', () => show(f))
  school.append(el)
  return f
})

function show(f) {
  active = f
  const text = document.createElement('small')
  text.textContent = f.stage
  tooltip.replaceChildren(f.title, text)
  tooltip.hidden = false
  placeTip()
}
function hide(f = active) {
  if (f === active) {
    active = null
    tooltip.hidden = true
  }
}
function placeTip() {
  if (!active) return
  const inset = tooltip.offsetWidth / 2 + 8
  tooltip.style.left = Math.min(w - inset, Math.max(inset, active.px)) + 'px'
  tooltip.style.top = active.py - active.width * 0.31 - 21 + 'px'
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') hide()
})

const bubbles = Array.from({ length: 44 }, () => {
  const b = document.createElement('i')
  const r = 2 + Math.random() ** 3 * 15
  b.style.cssText = 'width:' + r + 'px;height:' + r + 'px;opacity:' + (Math.random() * 0.48 + 0.2)
  school.prepend(b)
  return { b, x: Math.random(), y: Math.random(), speed: 9 + Math.random() * 20 }
})
function layout() {
  food?.el.remove()
  food = null
  const rect = ocean.getBoundingClientRect()
  w = rect.width
  h = rect.height
  const d = Math.min(devicePixelRatio || 1, 2)
  canvas.width = Math.round(w * d)
  canvas.height = Math.round(h * d)
  const ctx = canvas.getContext('2d')
  ctx.scale(d, d)
  paintReef(ctx, w, h, mode)
  const phone = narrow.matches
  const headline = $('.intro').getBoundingClientRect().top - rect.top
  for (const f of fish) {
    f.el.hidden = phone && f.mx === undefined
    f.cx = (phone ? f.mx : f.x) * w
    f.cy = (phone ? f.my : f.y) * h
    f.width = f.size * Math.max(0.49, Math.min(1.28, w / (phone ? 705 : 1420)))
    if (!phone && f.y < 0.3) f.cy = Math.min(f.cy, headline - f.width * 0.32 - 20)
    f.el.style.width = f.width + 'px'
    const color = mode === 'glow' ? f.color : mode === 'ink' ? '#d2e7f0' : '#092f46'
    const body = f.el.querySelector('.body')
    body.style.stroke = color
    body.style.fill = mode === 'water' ? f.color : mode === 'ink' ? '#1e3544' : f.color + '42'
    body.querySelector('circle').style.fill = color
    f.el.querySelector('svg > path').style.stroke = mode === 'water' ? color : '#fff'
  }
  hide()
  draw()
}
function draw() {
  const phone = narrow.matches
  let pull = 0
  if (food) {
    const age = clock - food.start
    if (age > 2.8) {
      food.el.remove()
      food = null
    } else {
      pull = Math.min(1, age / 0.92, Math.max(0, (2.8 - age) / 1.36))
      pull = pull * pull * (3 - 2 * pull)
      food.el.style.transform = 'translate(' + food.x + 'px,' + (food.y + age * 24) + 'px)'
      food.el.style.opacity = Math.max(0, 1.5 - age)
    }
  }
  for (const f of fish) {
    if (f.el.hidden) continue
    const { i, cx, cy, width, dir, el } = f
    const phase = clock * 0.64 + i * 1.86
    const dx = Math.sin(phase) * (phone ? 10 : Math.min(w * 0.026, 43))
    const dy = Math.cos(phase * 1.64) * (phone ? 6 : 16)
    const x = cx + dx,
      y = cy + dy
    const near = food?.near.indexOf(f) ?? -1
    f.px = near < 0 ? x : x + pull * (food.x - dir * width * 0.52 - x)
    f.py = near < 0 ? y : y + pull * (food.y + 24 + near * 27 - y)
    el.style.transform =
      'translate(' +
      f.px +
      'px,' +
      f.py +
      'px) translate(-50%,-50%) rotate(' +
      -5 * Math.sin(phase * 1.64) * dir +
      'deg)'
    f.tail.setAttribute('transform', 'rotate(' + Math.sin(clock * 4 + i) * 9 + ' -27 0)')
  }
  for (const { b, x, y, speed } of bubbles) {
    b.style.transform =
      'translate(' +
      (x * w + 12 * Math.sin(clock + x * 33)) +
      'px,' +
      (h + 18 - ((y * h + clock * speed) % (h + 48))) +
      'px)'
  }
  placeTip()
}
function tick(now) {
  if (!previous || now - previous >= 30) {
    clock += previous ? Math.min(0.1, (now - previous) / 1000) : 0
    previous = now
    draw()
  }
  frame = requestAnimationFrame(tick)
}
function updateMotion() {
  cancelAnimationFrame(frame)
  previous = 0
  if (visible && !paused && !document.hidden) frame = requestAnimationFrame(tick)
  motion.setAttribute('aria-label', paused ? 'Resume animation' : 'Pause animation')
  motion.querySelector('use').setAttribute('href', paused ? '#play' : '#pause')
  feed.hidden = paused
  if (paused && food) {
    food.el.remove()
    food = null
    draw()
  }
}
function drop(x, y) {
  hide()
  if (paused) return
  food?.el.remove()
  const el = document.createElement('span')
  el.className = 'flakes'
  school.append(el)
  const distance = (f) => Math.hypot(f.px - x, f.py - y)
  const near = fish
    .filter((f) => !f.el.hidden && f.stage !== 'Done' && f.stage !== 'Question')
    .sort((a, b) => distance(a) - distance(b))
    .slice(0, 1)
  food = { el, x, y, near, start: clock }
  if (near.length) food.x = Math.max(near[0].width, Math.min(w - near[0].width, x))
  draw()
}
canvas.addEventListener('click', (e) => drop(e.offsetX, e.offsetY))
feed.addEventListener('click', () => drop(w * 0.49, h * 0.678))
if (matchMedia('(pointer:coarse)').matches) feed.textContent = 'Tap the water to feed the fish'
motion.addEventListener('click', () => {
  paused = !paused
  updateMotion()
})
reduce.addEventListener('change', () => {
  paused = reduce.matches
  updateMotion()
})
document.addEventListener('visibilitychange', updateMotion)
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting
  updateMotion()
}).observe(ocean)
for (const button of document.querySelectorAll('[data-mode]')) {
  button.onclick = () => {
    mode = button.dataset.mode
    document.documentElement.dataset.look = mode
    $('header img').src = mode === 'water' ? 'media/wordmark-light.svg' : 'media/wordmark.svg'
    for (const b of document.querySelectorAll('[data-mode]'))
      b.setAttribute('aria-pressed', String(b === button))
    layout()
  }
}
$('.controls').hidden = false
new ResizeObserver(layout).observe(ocean)
layout()
updateMotion()

const video = $('video')
$('.watch').addEventListener('click', (e) => {
  if (!e.metaKey && !e.ctrlKey && !e.shiftKey) video.play().catch(() => video.focus())
})
const copy = $('#copy')
copy.hidden = false
let reset
copy.onclick = async () => {
  const code = $('code')
  const label = copy.querySelector('span')
  try {
    await navigator.clipboard.writeText(code.textContent)
    label.textContent = 'Copied!'
  } catch {
    const selection = getSelection()
    selection.selectAllChildren(code)
    label.textContent = 'Selected'
  }
  clearTimeout(reset)
  reset = setTimeout(() => {
    label.textContent = 'Copy'
  }, 2000)
}
