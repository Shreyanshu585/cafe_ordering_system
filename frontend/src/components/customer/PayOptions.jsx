import { DEMO_PAYMENTS } from '../../utils/cafe'
import Select from '../common/Select'

export default function PayOptions({ value, onChange }) {
  const set = (patch) => onChange({ ...value, ...patch })
  return (
    <fieldset className="space-y-3">
      <legend className="mb-2 font-semibold">Payment method</legend>
      <label className="flex gap-3 rounded-xl border border-latte p-3">
        <input type="radio" name="method" checked={value.method === 'CASH'} onChange={() => set({ method: 'CASH' })} />
        <span>Cash at counter<span className="block text-sm text-coffee">Stays pending until staff confirm it.</span></span>
      </label>
      {DEMO_PAYMENTS && (
        <label className="flex gap-3 rounded-xl border border-latte p-3">
          <input type="radio" name="method" checked={value.method !== 'CASH'} onChange={() => set({ method: 'UPI' })} />
          <span>Online (demo)<span className="block text-sm text-coffee">Simulated. No money is taken.</span></span>
        </label>
      )}
      {value.method !== 'CASH' && (
        <div className="grid grid-cols-2 gap-3">
          <Select label="Type" value={value.method} onChange={(e) => set({ method: e.target.value })}>
            <option value="UPI">UPI</option><option value="CARD">Card</option>
          </Select>
          <Select label="Demo result" value={value.result} onChange={(e) => set({ result: e.target.value })}>
            <option value="">Choose</option><option value="SUCCESS">Simulate success</option><option value="FAILED">Simulate failure</option>
          </Select>
        </div>
      )}
    </fieldset>
  )
}

export const paymentBody = (orderId, { method, result }) =>
  method === 'CASH' ? { orderId, paymentMethod: method } : { orderId, paymentMethod: method, mockPaymentResult: result }
