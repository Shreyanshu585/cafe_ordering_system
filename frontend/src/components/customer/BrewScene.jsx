import { BellRing, CircleCheck, Clock, Coffee } from 'lucide-react'
import { BrewCup } from '../fx/BrewLoader'

const SCENES = {
  PENDING: ['Waiting for the cafe to accept your order', <Clock key="i" className="size-16 animate-pulse text-accent" />],
  CONFIRMED: ['Accepted. Grinding the beans next', <Coffee key="i" className="size-16 animate-bounce text-coffee" />],
  PREPARING: ['Your order is being prepared', <BrewCup key="i" />],
  READY: ['Ready! Enjoy it while it is hot', <div key="i" className="flex items-center gap-2"><BrewCup pour={false} steam /><BellRing className="wiggle size-10 text-accent" /></div>],
  COMPLETED: ['Completed. Thank you!', <CircleCheck key="i" className="pop size-16 text-sage" />],
}

export default function BrewScene({ status }) {
  const scene = SCENES[status]
  if (!scene) return null
  return (
    <div className="mb-5 flex flex-col items-center gap-2 text-center">
      <div className="grid h-32 place-items-center">{scene[1]}</div>
      <p className="font-display text-lg font-bold">{scene[0]}</p>
    </div>
  )
}
