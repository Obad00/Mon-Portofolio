// One drawing per project, on a 200 x 200 grid, read by the engine as strings.
// A project without a drawing here gets its initials: nothing else to do.
import { word } from './word.js'

const circle = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`

const SHAPES = {
  kart: 'M5 45H195V155H5ZM26 68V118H76V68ZM96 72V88H174V72ZM96 104V118H146V104Z',
  oryza: 'M100 5Q140 60 100 115Q60 60 100 5ZM38 65Q94 100 94 190Q32 155 38 65ZM162 65Q168 155 106 190Q106 100 162 65Z',
  nexlog: 'M0 50H115V140H0ZM123 78H162L198 112V140H123ZM138 92V114H176L154 92Z' + circle(42, 167, 19) + circle(156, 167, 19),
  altiora: 'M100 2L116 68L198 120V140L115 114L111 164L138 184V198L100 188L62 198V184L89 164L85 114L2 140V120L84 68Z',
  kaisse: 'M35 20L51 5L67 20L84 5L100 20L116 5L133 20L149 5L165 20V195H35ZM55 42V56H145V42ZM55 75V89H145V75ZM55 108V122H145V108ZM100 142V172H145V142Z',
  etal: 'M22 15H178L198 80H2ZM12 90H32V195H12ZM168 90H188V195H168ZM50 128H150V195H50Z',
  agri: 'M90 198V112Q24 112 12 38Q84 36 100 96Q114 24 188 10Q188 88 110 112V198Z',
  nour: 'M50 2H150V198H50ZM66 26V170H134V26Z' + circle(100, 98, 25),
  pmd: circle(100, 100, 97) + circle(100, 100, 70) + 'M31 88H169V112H31ZM88 112H112V169H88Z',
  cxbd: 'M5 142H43V195H5ZM57 102H95V195H57ZM108 58H146V195H108ZM159 8H197V195H159Z',
  noir: circle(100, 130, 67) + circle(100, 130, 43) + 'M68 2H132L154 28L100 60L46 28Z',
  ndiaga: 'M0 25H200V148H0ZM16 41V132H184V41ZM55 166H145V184H55ZM112 46L70 92H96L88 127L132 80H106Z',
  club: 'M5 15H195V140H98L50 192V140H5Z' + circle(52, 78, 15) + circle(100, 78, 15) + circle(148, 78, 15),
  photo: 'M5 50H58L74 22H126L142 50H195V178H5Z' + circle(100, 114, 46) + circle(100, 114, 26),
  obad: 'M72 5Q100 34 128 5L195 58L168 96L146 80L164 196H36L54 80L32 96L5 58Z',
  yello: 'M0 72H58V128H0ZM58 93H90V107H58ZM90 21H104V179H90ZM104 21H126V35H104ZM104 93H126V107H104ZM104 165H126V179H104ZM126 2H198V54H126ZM126 74H198V126H126ZM126 146H198V198H126Z',
}

const fitted = (paint) => (context, width, height) => {
  const scale = Math.min(width * 0.8, height * 0.94) / 200
  context.translate(width / 2 - 100 * scale, height / 2 - 100 * scale)
  context.scale(scale, scale)
  paint(context)
}

// The SANKORA HAUSS symbol is drawn with strokes, not with a filled shape.
function paintSankora(context) {
  context.scale(1.9, 1.9)
  context.translate(-7.5, -7.5)
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.lineWidth = 12
  context.stroke(new Path2D('M74 26A16 16 0 0 0 44 34V60H76V86A16 16 0 0 1 46 94'))
  context.lineWidth = 8
  context.stroke(new Path2D('M20 42V78M100 42V78'))
}

const initials = (title) =>
  title
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 3)
    .join('')
    .toUpperCase()

const cache = new Map()

// Always returns the same function for a project, so React can compare it.
export function motifFor(project) {
  if (!cache.has(project.id)) {
    const shape = SHAPES[project.id]
    if (project.id === 'sankora') cache.set(project.id, fitted(paintSankora))
    else if (shape) cache.set(project.id, fitted((context) => context.fill(new Path2D(shape), 'evenodd')))
    else cache.set(project.id, word(initials(project.t), { margin: 0.16 }))
  }
  return cache.get(project.id)
}
