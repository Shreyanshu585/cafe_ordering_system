import { useState } from 'react'
import { Link } from 'react-router-dom'
import * as reviewApi from '../../api/reviewApi'
import Async from '../../components/common/Async'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import EmptyState from '../../components/common/EmptyState'
import Modal from '../../components/common/Modal'
import Page from '../../components/common/Page'
import Stars from '../../components/common/Stars'
import ReviewForm from '../../components/customer/ReviewForm'
import useAction from '../../hooks/useAction'
import useFetch from '../../hooks/useFetch'
import { formatDateTime } from '../../utils/format'

export default function ReviewsPage() {
  const mine = useFetch(reviewApi.getMyReviews)
  const average = useFetch(reviewApi.getAverageRating)
  const [editing, setEditing] = useState(null)
  const [removing, setRemoving] = useState(null)
  const { busy, run } = useAction()
  const change = async (call, message, close) => {
    if (await run('review', call, message)) { close(null); mine.reload(); average.reload() }
  }

  return (
    <Page title="My reviews">
      {average.data > 0 && <div className="mb-4 flex items-center gap-3"><Stars value={average.data} /><span>Cafe average {average.data.toFixed(1)}</span></div>}
      <p className="mb-4 text-sm text-coffee">To add a review, open a completed and paid order from <Link to="/orders" className="underline">My orders</Link>.</p>
      <Async {...mine} onRetry={mine.reload}>
        {(reviews) => reviews.length === 0 ? <EmptyState title="No reviews yet" /> : (
          <ul className="space-y-3">
            {reviews.map((r) => (
              <li key={r.id}>
                <Card>
                  <div className="flex flex-wrap items-center justify-between gap-2"><Stars value={r.rating} /><span className="text-sm text-coffee">Order #{r.orderId}, {formatDateTime(r.createdAt)}</span></div>
                  <p className="my-3">{r.comment}</p>
                  <div className="flex gap-2"><Button variant="secondary" onClick={() => setEditing(r)}>Edit</Button><Button variant="danger" onClick={() => setRemoving(r)}>Delete</Button></div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </Async>
      <Modal open={editing !== null} title="Edit review" onClose={() => setEditing(null)}>
        {editing && <ReviewForm initial={editing} busy={busy !== null} onSubmit={(body) => change(() => reviewApi.updateReview(editing.id, body), 'Review updated', setEditing)} />}
      </Modal>
      <ConfirmDialog open={removing !== null} title="Delete this review?" message="This cannot be undone." confirmLabel="Delete" loading={busy !== null}
        onCancel={() => setRemoving(null)} onConfirm={() => change(() => reviewApi.deleteReview(removing.id), 'Review deleted', setRemoving)} />
    </Page>
  )
}
