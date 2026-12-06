import Cup3D from '../../components/fx/Cup3D'
import FloatingBeans from '../../components/fx/FloatingBeans'
import { CAFE } from '../../utils/cafe'

export default function Showcase() {
  return (
    <div className="aurora relative hidden flex-col items-center justify-center overflow-hidden rounded-3xl p-8 text-cream md:flex">
      <FloatingBeans count={8} />
      <Cup3D />
      <p className="relative font-display text-2xl font-bold">{CAFE.name}</p>
      <p className="relative text-latte">Good coffee is a few taps away.</p>
    </div>
  )
}
