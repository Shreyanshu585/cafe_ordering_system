import { useState } from 'react'
import Button from '../common/Button'
import Stars from '../common/Stars'

export default function ReviewForm({ initial, busy, onSubmit }) {
  const [rating, setRating] = useState(initial?.rating ?? 0)
  const [comment, setComment] = useState(initial?.comment ?? '')
  return (
    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (rating) onSubmit({ rating, comment: comment.trim() }) }}>
      <Stars value={rating} onChange={setRating} />
      <label className="block text-sm font-medium">Comment
        <textarea value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} rows={4} className="mt-1 w-full rounded-xl border border-latte p-3" />
      </label>
      {!rating && <p className="text-sm text-coffee">Choose a star rating to submit.</p>}
      <Button type="submit" disabled={!rating} loading={busy}>Save review</Button>
    </form>
  )
}
