import SoundButton from './SoundButton.jsx'

// wide: 1 = hidden on small screens, where the page is scrolled through instead.
const LINKS = [
  ['#projets', 'Projets', 0],
  ['#metiers', 'Métiers', 1],
  ['#experience', 'Expérience', 0],
  ['#parcours', 'Parcours', 1],
  ['#stack', 'Stack', 1],
  ['#apropos', 'À propos', 1],
  ['#contact', 'Contact', 0],
]

export default function Nav({ inviting }) {
  return (
    <nav className="nav" aria-label="Navigation principale">
      <div>
        {LINKS.map(([href, label, wide]) => (
          <a key={href} href={href} className={wide ? 'wide' : undefined}>{label}</a>
        ))}
      </div>
      <SoundButton inviting={inviting} />
    </nav>
  )
}
