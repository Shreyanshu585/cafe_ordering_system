import * as reviewApi from '../../api/reviewApi'
import Async from '../../components/common/Async'
import Page from '../../components/common/Page'
import Stars from '../../components/common/Stars'
import Table from '../../components/common/Table'
import useFetch from '../../hooks/useFetch'
import { formatDateTime } from '../../utils/format'

export default function ReviewsAdminPage() {
  const state = useFetch(reviewApi.getAllReviews)
  const average = useFetch(reviewApi.getAverageRating)
  return (
    <Page title="Reviews">
      {average.data > 0 && <div className="mb-4 flex items-center gap-3"><Stars value={average.data} /><span className="font-semibold">Average {average.data.toFixed(1)}</span></div>}
      <Async {...state} onRetry={state.reload}>
        {(reviews) => (
          <Table head={['Customer', 'Order', 'Rating', 'Comment', 'Date']} empty={!reviews.length && 'No reviews yet.'}>
            {reviews.map((r) => <tr key={r.id}><td>{r.customerEmail}</td><td>#{r.orderId}</td><td><Stars value={r.rating} /></td><td>{r.comment}</td><td>{formatDateTime(r.createdAt)}</td></tr>)}
          </Table>
        )}
      </Async>
    </Page>
  )
}
