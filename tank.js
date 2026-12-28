// The landing page has its own illustrated seascape. Paint the reef only on resize or a look change.
function paintReef(ctx, w, h, look) {
  const water = look === 'water',
    ink = look === 'ink'
  let seed = 781
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const { PI, sin, cos } = Math
  function dot(x, y, r, fill) {
    ctx.fillStyle = fill
    ctx.beginPath()
    ctx.arc(x, y, r, 0, PI * 2)
    ctx.fill()
  }
  function haze(x, y, r, col) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, col)
    g.addColorStop(1, col.slice(0, 7) + '00')
    dot(x, y, r, g)
  }
  function shape(color, line, lw = 1) {
    if (color) {
      ctx.fillStyle = color
      ctx.fill()
    }
    if (line) {
      ctx.lineWidth = lw
      ctx.strokeStyle = line
      ctx.stroke()
    }
  }
  const sea = ctx.createLinearGradient(0, 0, 0, h)
  const tones = water
    ? ['#73bccc', '#ade4ed', '#96d4df', '#4eacc0', '#146078']
    : ink
      ? ['#131e2a', '#172735', '#162330', '#182732', '#101d2b']
      : ['#051a31', '#0a334f', '#06203b', '#06213c', '#071428']
  ;[0, 0.22, 0.5, 0.77, 1].forEach((n, i) => sea.addColorStop(n, tones[i]))
  ctx.fillStyle = sea
  ctx.fillRect(0, 0, w, h)
  if (!ink) {
    haze(w * 0.55, -h * 0.19, h * 0.68, water ? '#ceffffa3' : '#1190b476')
    haze(w * 0.22, h * 0.84, h * 0.42, water ? '#1dc2ba39' : '#04769161')
    haze(w * 0.92, h * 0.73, h * 0.45, water ? '#57c0ca75' : '#23496e62')
    for (let i = 0; i < 78; i++) {
      const x = rand() * w,
        width = rand() ** 2 * w * 0.097 + 3
      const dx = (x - w * 0.67) * 0.8 - h * 0.23
      const beam = ctx.createLinearGradient(0, 0, 0, h * (0.26 + rand() * 0.65))
      beam.addColorStop(0, water ? '#d9ffff27' : '#7afaff0e')
      beam.addColorStop(1, '#7afaff00')
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x + width, 0)
      ctx.lineTo(x + dx + width * 1.65, h)
      ctx.lineTo(x + dx, h)
      shape(beam)
    }
    // Broken ribbons of light on the surface.
    ctx.save()
    ctx.scale(w / 1400, h / 880)
    for (let i = 0; i < 350; i++) {
      const x = rand() * 1490 - 80,
        y = rand() ** 2 * 89,
        s = rand() * 125 + 22
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.bezierCurveTo(x + s * 0.44, y + rand() * 13, x + s * 0.6, y - 8, x + s, y + 6)
      ctx.quadraticCurveTo(x + s * 0.5, y + rand() * 9, x, y)
      ctx.globalAlpha = (1 - y / 89) * rand() * 0.12
      shape('#87dfff')
    }
    ctx.restore()
  }
  for (let i = 0; i < (w * h) / 2150; i++) {
    const x = rand() * w,
      y = rand() * h
    ctx.globalAlpha = rand() * (Math.abs(x / w - 0.5) < 0.29 ? 0.28 : 0.68)
    const r = rand() ** 4 * 1.55 + 0.36
    if (r > 1.45) haze(x, y, 8, '#60e2ff83')
    dot(x, y, r, water ? '#fff' : '#acefff')
  }
  ctx.globalAlpha = 1
  // Schools in the distance
  for (const [fx, fy, d] of [
    [0.25, 0.19, 1],
    [0.79, 0.69, -1],
    [0.058, 0.51, 1],
  ]) {
    for (let i = 0; i < 11; i++) {
      ctx.save()
      ctx.translate(fx * w + rand() * w * 0.094, fy * h + rand() * 47)
      let k = 0.3 + rand() * 0.5
      ctx.scale(k * d, k)
      ctx.rotate(-0.25)
      ctx.beginPath()
      ctx.moveTo(-9, 0)
      ctx.quadraticCurveTo(0, -6, 10, 0)
      ctx.quadraticCurveTo(0, 6, -9, 0)
      ctx.lineTo(-15, 4)
      ctx.lineTo(-15, -5)
      shape(water ? '#01506647' : '#020f2159')
      ctx.restore()
    }
  }
  // Rock shelves and the dark sand that blends into the rest of the page.
  for (let i = 0; i < 4; i++) {
    ctx.beginPath()
    ctx.moveTo(0, h)
    for (let x = 0; x < w + 30; x += 24) {
      const edge = Math.pow(Math.abs(x / w - 0.5) * 2, 3)
      const depth = 0.84 + 0.048 * i - edge * (0.32 - 0.06 * i)
      ctx.lineTo(x, h * depth + sin(x * 0.017 + i * 4) * 15 + rand() * 16)
    }
    ctx.lineTo(w, h)
    shape(
      (water
        ? ['#368599', '#2b7584', '#19556a', '#0b3148']
        : ink
          ? ['#1b2c39', '#152331', '#0e1d29', '#091728']
          : ['#0c3651', '#082b44', '#061d34', '#061529'])[i],
      ink ? '#3d5060' : null,
    )
  }
  const scale = Math.min(w / 1260, h / 820),
    k = Math.max(0.58, scale)
  function grass(x, y, height, spread, colors, count) {
    ctx.save()
    ctx.translate(x, y)
    for (let j = 0; j < count; j++) {
      const len = height * (0.32 + rand() * 0.68),
        lean = (rand() - 0.5) * spread
      const endX = lean + rand() * 38 - 19,
        thick = len * (0.015 + rand() * 0.045)
      const bend = (rand() - 0.5) * len * 0.43
      const [a, b] = colors
      const blade = ctx.createLinearGradient(0, 0, 0, -len)
      blade.addColorStop(0, a)
      blade.addColorStop(1, b)
      ctx.beginPath()
      ctx.moveTo(-thick, 0)
      ctx.bezierCurveTo(-thick - bend, -len * 0.49, lean + bend - thick * 1.5, -len * 0.58, endX, -len)
      ctx.bezierCurveTo(lean + bend + thick * 1.2, -len * 0.58, thick - bend, -len * 0.49, thick, 0)
      shape(ink ? '#142332' : blade, ink ? '#88a4b395' : null)
    }
    ctx.restore()
  }
  function coral(x, y, len, col, bud) {
    ctx.lineCap = 'round'
    function fork(x, y, angle, size, depth) {
      const a = angle * 0.67 + rand() * 0.62 - 0.31
      const X = x + Math.sin(angle) * size,
        Y = y - cos(a) * size
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.quadraticCurveTo(x + sin(a) * size * 0.68, Y + size * 0.65, X, Y)
      shape(null, col, depth * 1.6 * k + 1)
      if (depth > 0) {
        fork(X, Y, angle * 0.66 - 0.25 - rand() * 0.65, size * (0.56 + 0.32 * rand()), depth - 1)
        fork(X, Y, angle * 0.66 + 0.25 + rand() * 0.65, size * (0.56 + 0.32 * rand()), depth - 1)
      } else {
        if (!ink) haze(X, Y, 12 * k, bud + '54')
        dot(X, Y, k * (1.7 + rand() * 2.1), bud)
      }
    }
    fork(x, y, 0.02, len, 4)
  }
  for (const side of [0, 1]) {
    ctx.save()
    ctx.translate(w * side, h)
    if (side) ctx.scale(-1, 1)
    const a = side ? 1 : 0.86
    const kelp = water ? ['#124258', '#239578'] : ['#07263e', '#147382']
    for (let i = 0; i < 12; i++) {
      const x = rand() * 0.37 * w
      grass(
        x,
        -h * 0.048,
        (223 - (x / w) * 390) * k,
        110 * k,
        ['#071d31', water ? '#307378' : '#0e485d'],
        6,
      )
    }
    grass(0.041 * w, -h * 0.07, 395 * k * a, 190 * k, kelp, 14)
    grass(0.159 * w, -h * 0.075, (233 * k) / a, 125 * k, kelp, 9)
    grass(0.27 * w, -h * 0.037, 148 * k, 104 * k, kelp, 7)
    for (let j = 0; j < 3; j++) {
      let x = w * [0.104, 0.23, 0.028][j],
        y = -h * [0.11, 0.057, 0.075][j]
      let color = ink ? '#8197a5' : j === 1 ? '#59f1df' : side ? '#ff9ac9' : '#ac9bff'
      coral(
        x,
        y,
        [47, 28, 29][j] * k * a,
        ink ? '#517080' : j === 1 ? '#1e7c86' : side ? '#9d497d' : '#524884',
        color,
      )
    }
    for (let j = 0; j < 40; j++) {
      let x = rand() * 0.41 * w,
        y = -(0.117 - (x / w) * 0.24) * h + rand() * 41,
        r = (rand() * 45 + 8) * k
      ctx.beginPath()
      ctx.ellipse(x, y, r * 1.32, r * 0.77, rand() - 0.5, 0, 2 * PI)
      shape(j < 20 ? '#0a3047' : '#051b30', ink ? '#324556' : '#17506975')
    }
    grass(0, 8, (281 * k) / a, 250 * k, ['#04131f', '#092c39'], 15)
    grass(w * 0.175, 25, 170 * k, 122 * k, ['#031123', '#0a4252'], 13)
    grass(w * 0.295, 10, 103 * k, 141 * k, ['#020e1c', '#105066'], 8)
    ctx.restore()
  }
  const floor = ctx.createLinearGradient(0, h * 0.82, 0, h)
  floor.addColorStop(0, '#04121f00')
  floor.addColorStop(1, '#04121f')
  ctx.fillStyle = floor
  ctx.fillRect(0, h * 0.82, w, h * 0.18)
}
