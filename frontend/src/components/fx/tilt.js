// Spread onto an element with the "tilt" class: {...tiltHandlers}
export const tiltHandlers = {
  onPointerMove: (e) => {
    if (e.pointerType !== 'mouse') return
    const box = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--rx', `${((e.clientY - box.top) / box.height - 0.5) * -9}deg`)
    e.currentTarget.style.setProperty('--ry', `${((e.clientX - box.left) / box.width - 0.5) * 9}deg`)
  },
  onPointerLeave: (e) => {
    e.currentTarget.style.removeProperty('--rx')
    e.currentTarget.style.removeProperty('--ry')
  },
}
