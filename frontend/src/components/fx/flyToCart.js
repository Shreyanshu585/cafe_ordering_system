// Sends a coffee bean from the clicked button to the cart icon.
export function flyToCart(from) {
  const target = document.querySelector('[data-cart]')
  if (!target || !from || !Element.prototype.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const a = from.getBoundingClientRect()
  const b = target.getBoundingClientRect()
  const dot = document.createElement('span')
  dot.className = 'fly-dot'
  dot.innerHTML = '<i class="bean" style="margin:0"></i>'
  dot.style.left = `${a.left + a.width / 2}px`
  dot.style.top = `${a.top}px`
  document.body.append(dot)
  const x = b.left - a.left - a.width / 2 + b.width / 2
  const y = b.top - a.top
  dot.animate([
    { transform: 'translate(0, 0) scale(1.3)' },
    { transform: `translate(${x * 0.5}px, ${y * 0.5 - 90}px) rotate(200deg) scale(1.1)`, offset: 0.5 },
    { transform: `translate(${x}px, ${y}px) rotate(400deg) scale(.4)` },
  ], { duration: 750, easing: 'cubic-bezier(.4,0,.2,1)' }).onfinish = () => dot.remove()
}
