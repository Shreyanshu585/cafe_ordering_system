import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link, useLocation } from 'react-router-dom'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import Input from '../../components/common/Input'
import { useAuth } from '../../context/AuthContext'
import Showcase from './Showcase'
import { friendlyError } from '../../utils/errors'
import { readTableId } from '../../utils/redirect'

function check({ name, email, password }, isRegister) {
  const errors = {}
  if (isRegister && !name.trim()) errors.name = 'Enter your name.'
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) errors.email = 'Enter a valid email.'
  if (!password) errors.password = 'Enter your password.'
  else if (isRegister && password.length < 8) errors.password = 'Use at least 8 characters.'
  return errors
}

// auth-service answers 500 for a wrong password or a duplicate email,
// with no usable message, so the wording here has to stay general.
function failureMessage(error, isRegister) {
  if ([400, 401, 403, 500].includes(error.response?.status)) {
    return isRegister
      ? 'Could not create the account. This email may already be registered.'
      : 'Sign in failed. Check your email and password.'
  }
  return friendlyError(error)
}

export default function AuthForm({ mode }) {
  const isRegister = mode === 'register'
  const auth = useAuth()
  const { search, state } = useLocation()
  const tableId = readTableId(search)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  const field = (name) => ({
    name,
    value: form[name],
    error: errors[name],
    onChange: (e) => setForm((f) => ({ ...f, [name]: e.target.value })),
  })

  async function submit(event) {
    event.preventDefault()
    const found = check(form, isRegister)
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy(true)
    try {
      const data = { ...form, name: form.name.trim(), email: form.email.trim() }
      await (isRegister ? auth.register(data) : auth.login(data))
      toast.success(isRegister ? 'Account created' : 'Welcome back')
      // GuestRoute redirects as soon as the user is set.
    } catch (error) {
      toast.error(failureMessage(error, isRegister))
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-6 px-4 py-10 md:grid-cols-2">
      <Showcase />
      <Card className="self-center md:p-8">
        <h1 className="text-3xl font-bold">{isRegister ? 'Create account' : 'Sign in'}</h1>
        {tableId && <p className="mt-1 text-coffee">Sign in to order from your table.</p>}
        <form onSubmit={submit} noValidate className="mt-6 space-y-4">
          {isRegister && <Input label="Name" autoComplete="name" {...field('name')} />}
          <Input label="Email" type="email" autoComplete="email" {...field('email')} />
          <Input label="Password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} {...field('password')} />
          <Button type="submit" loading={busy} className="w-full">{isRegister ? 'Register' : 'Sign in'}</Button>
        </form>
        <p className="mt-4 text-center text-sm">
          {isRegister ? 'Already have an account? ' : 'New here? '}
          <Link to={{ pathname: isRegister ? '/login' : '/register', search }} state={state} className="font-semibold text-accent-dark underline">
            {isRegister ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
      </Card>
    </div>
  )
}
