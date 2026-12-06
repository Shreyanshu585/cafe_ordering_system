import * as analyticsApi from '../../api/analyticsApi'
import * as paymentApi from '../../api/paymentApi'
import * as reviewApi from '../../api/reviewApi'
import useFetch from '../../hooks/useFetch'

const value = (r) => (r.status === 'fulfilled' ? r.value : null)

// Each source can fail on its own without blanking the whole page.
export default function useAnalytics() {
  return useFetch(async () => {
    const results = await Promise.allSettled([
      analyticsApi.getOverview(), analyticsApi.getTopProducts(), paymentApi.getAllPayments(), reviewApi.getAverageRating(),
    ])
    if (results.every((r) => r.status === 'rejected')) throw results[0].reason
    const [overview, top, payments, rating] = results.map(value)
    return { overview, top, payments, rating, partial: results.some((r) => r.status === 'rejected') }
  }, { interval: 60000 })
}
