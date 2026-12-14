import { useState } from 'react'
import amazonLogoBlack from '../../amazon_logo_black.png'
import { apiRequest, authRequest, saveSession } from '../utils/api.js'
import './AccountPage.css'

const pageCopy = {
  'sign-in': {
    title: 'Sign in',
    submit: 'Continue',
    fields: [
      { name: 'email', label: 'Email or mobile phone number', type: 'text', autoComplete: 'email' },
      { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
    ],
    alternate: 'Create your Amazon Clone account',
    alternatePage: 'sign-up',
    alternatePrompt: 'New to Amazon Clone?',
  },
  'sign-up': {
    title: 'Create account',
    submit: 'Create your Amazon Clone account',
    fields: [
      { name: 'name', label: 'Your name', type: 'text', autoComplete: 'name' },
      { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
      { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password' },
      { name: 'confirmPassword', label: 'Re-enter password', type: 'password', autoComplete: 'new-password' },
    ],
    alternate: 'Sign in',
    alternatePage: 'sign-in',
    alternatePrompt: 'Already have an account?',
  },
  'seller-sign-in': {
    title: 'Seller sign in',
    submit: 'Sign in',
    fields: [
      { name: 'email', label: 'Business email or mobile phone number', type: 'text', autoComplete: 'email' },
      { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
    ],
    alternate: 'Create a seller account',
    alternatePage: 'seller-sign-up',
    alternatePrompt: 'New to selling on Amazon Clone?',
  },
  'seller-sign-up': {
    title: 'Create your seller account',
    submit: 'Create seller account',
    fields: [
      { name: 'name', label: 'Your name', type: 'text', autoComplete: 'name' },
      { name: 'email', label: 'Business email', type: 'email', autoComplete: 'email' },
      { name: 'storeName', label: 'Store or business name', type: 'text', autoComplete: 'organization' },
      { name: 'password', label: 'Create password', type: 'password', autoComplete: 'new-password' },
      { name: 'confirmPassword', label: 'Re-enter password', type: 'password', autoComplete: 'new-password' },
    ],
    alternate: 'Sign in to seller account',
    alternatePage: 'seller-sign-in',
    alternatePrompt: 'Already selling on Amazon Clone?',
  },
}

function AccountPage({ page, onNavigate, onAuthenticated }) {
  const copy = pageCopy[page] || pageCopy['sign-in']
  const isSeller = page.startsWith('seller-')
  const isSignUp = page.endsWith('sign-up')
  const [values, setValues] = useState({})
  const [feedback, setFeedback] = useState('')
  const [showDashboardPreview, setShowDashboardPreview] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSignUp && values.password !== values.confirmPassword) {
      setFeedback('The passwords do not match. Please check them and try again.')
      setShowDashboardPreview(false)
      return
    }
    setIsSubmitting(true)
    setFeedback('')
    try {
      const result = isSignUp
        ? await authRequest('signup', {
            email: values.email.trim(),
            password: values.password,
            data: {
              full_name: values.name.trim(),
              ...(isSeller ? { store_name: values.storeName.trim() } : {}),
            },
          })
        : await authRequest('token?grant_type=password', {
            email: values.email.trim(),
            password: values.password,
          })

      if (!result.access_token) {
        setFeedback('Check your email to confirm your account, then return here to sign in.')
        return
      }

      if (isSeller) {
        let sellerProfile
        try {
          sellerProfile = await apiRequest('/api/v1/seller/profile', { token: result.access_token })
        } catch (error) {
          if (!isSignUp && error.message.includes('not found')) {
            const storeName = result.user?.user_metadata?.store_name
            if (!storeName) throw new Error('This account has no seller profile yet. Create a seller account first.')
            sellerProfile = await apiRequest('/api/v1/seller/profile', {
              method: 'PUT', token: result.access_token,
              body: { store_name: storeName, business_email: result.user.email },
            })
          } else if (isSignUp && error.message.includes('not found')) {
            sellerProfile = await apiRequest('/api/v1/seller/profile', {
              method: 'PUT', token: result.access_token,
              body: { store_name: values.storeName.trim(), business_email: values.email.trim() },
            })
          } else {
            throw error
          }
        }
        if (!sellerProfile) {
          sellerProfile = await apiRequest('/api/v1/seller/profile', {
            method: 'PUT', token: result.access_token,
            body: { store_name: values.storeName.trim(), business_email: values.email.trim() },
          })
        }
      }

      saveSession(result)
      onAuthenticated?.(result)
      setFeedback(isSeller ? 'Seller account connected. Opening your dashboard…' : 'You are signed in.')
      onNavigate(isSeller ? 'seller-dashboard' : 'home')
    } catch (error) {
      setFeedback(error.message || 'Sign-in could not be completed. Please try again.')
      setShowDashboardPreview(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className={`account-page-shell${isSeller ? ' seller-account-page' : ''}`} aria-labelledby="account-page-title">
      <button className="account-logo-button" type="button" onClick={() => onNavigate('home')} aria-label="Return to home">
        <img src={amazonLogoBlack} alt="Amazon" />
        {isSeller && <span>seller</span>}
      </button>

      <div className="account-card">
        <h1 id="account-page-title">{copy.title}</h1>
        {isSeller && <p className="account-intro">Manage your selling account and grow your business.</p>}
        <form onSubmit={handleSubmit}>
          {copy.fields.map((field) => (
            <label className="account-field" key={field.name}>
              <span>{field.label}</span>
              <input
                name={field.name}
                type={field.type}
                autoComplete={field.autoComplete}
                required
                minLength={field.name === 'password' && isSignUp ? 8 : undefined}
                value={values[field.name] || ''}
                onChange={(event) => {
                  setValues((current) => ({ ...current, [field.name]: event.target.value }))
                  setFeedback('')
                  setShowDashboardPreview(false)
                }}
              />
              {field.name === 'password' && isSignUp && <small>Passwords must be at least 8 characters.</small>}
            </label>
          ))}
          {feedback && <p className={`account-feedback${feedback.includes('signed in') || feedback.includes('connected') || feedback.includes('Check your email') ? ' account-feedback-success' : ''}`} role="status">{feedback}</p>}
          {showDashboardPreview && <button className="account-demo-dashboard" type="button" onClick={() => onNavigate('seller-dashboard')}>Open seller dashboard preview</button>}
          <button className="account-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Please wait…' : copy.submit}</button>
        </form>
        <p className="account-terms">By continuing, you agree to the Amazon Clone Conditions of Use and Privacy Notice.</p>
        {!isSeller && !isSignUp && <details className="account-help">
          <summary>Need help?</summary>
          <p>For this frontend preview, password recovery and account support are not connected yet.</p>
        </details>}
      </div>

      <div className="account-alternate">
        <p>{copy.alternatePrompt}</p>
        <button type="button" onClick={() => onNavigate(copy.alternatePage)}>{copy.alternate}</button>
      </div>

      {isSeller && <p className="seller-account-switch">Shopping instead? <button type="button" onClick={() => onNavigate('sign-in')}>Go to customer sign in</button></p>}
      {!isSeller && isSignUp && <p className="customer-account-switch">Selling on Amazon Clone? <button type="button" onClick={() => onNavigate('seller-sign-up')}>Create a seller account</button></p>}

      <footer className="account-mini-footer">
        <div><a href="#conditions">Conditions of Use</a><a href="#privacy">Privacy Notice</a><a href="#help">Help</a></div>
        <span>© 2026, Amazon Clone college project</span>
      </footer>
    </section>
  )
}

export default AccountPage
