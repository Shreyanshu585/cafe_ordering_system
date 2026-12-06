import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import * as categoryApi from '../../api/categoryApi'
import * as productApi from '../../api/productApi'
import Async from '../../components/common/Async'
import Button from '../../components/common/Button'
import Page from '../../components/common/Page'
import SmartImage from '../../components/common/SmartImage'
import QuantityControl from '../../components/customer/QuantityControl'
import TableBanner from '../../components/customer/TableBanner'
import { useCart } from '../../context/CartContext'
import { useTableSession } from '../../context/TableSessionContext'
import useFetch from '../../hooks/useFetch'
import { flyToCart } from '../../components/fx/flyToCart'
import { formatPrice } from '../../utils/format'

export default function ProductPage() {
  const { id } = useParams()
  const { session } = useTableSession()
  const { add, busy } = useCart()
  const [quantity, setQuantity] = useState(1)
  const state = useFetch(async () => {
    const product = await productApi.getProduct(id)
    const category = await categoryApi.getCategoryById(product.categoryId).catch(() => null)
    return { product, category }
  }, { key: id })

  return (
    <Page title="Details" actions={<Link to="/menu" className="font-semibold text-accent-dark underline">Back to menu</Link>}>
      <TableBanner />
      <Async {...state} onRetry={state.reload}>
        {({ product, category }) => {
          const available = product.available && product.active
          return (
            <div className="grid gap-6 md:grid-cols-2">
              <SmartImage src={product.imageURL} alt={product.name} className="aspect-square w-full rounded-3xl" />
              <div className="space-y-4">
                {category && <p className="text-sm font-semibold text-accent-dark">{category.name}</p>}
                <h2 className="text-3xl font-bold">{product.name}</h2>
                <p className="text-coffee">{product.description}</p>
                <p className="text-2xl font-bold">{formatPrice(product.price)}</p>
                <p className="font-medium">{available ? 'Available' : 'Currently unavailable'}</p>
                {available && (
                  <div className="flex flex-wrap items-center gap-4">
                    <QuantityControl label={product.name} value={quantity} onChange={(q) => setQuantity(Math.max(1, q))} />
                    <Button disabled={!session} loading={busy === product.id} onClick={async (e) => { const button = e.currentTarget; if (await add(product.id, quantity)) flyToCart(button) }}>Add to Cart</Button>
                  </div>
                )}
              </div>
            </div>
          )
        }}
      </Async>
    </Page>
  )
}
