import { useEffect, useState } from 'react'
import emailjs from '@emailjs/browser'
import { FiX } from 'react-icons/fi'

const initialForm = {
    name: '',
    email: '',
    category: '',
    project: '',
}

function ContactModal({ isOpen, onClose }) {
    const [form, setForm] = useState(initialForm)
    const [status, setStatus] = useState({ type: '', message: '' })
    const [isSending, setIsSending] = useState(false)

    useEffect(() => {
        if (!isOpen) return undefined

        const handleEscape = (event) => {
            if (event.key === 'Escape') onClose()
        }

        document.addEventListener('keydown', handleEscape)
        document.body.style.overflow = 'hidden'

        return () => {
            document.removeEventListener('keydown', handleEscape)
            document.body.style.overflow = ''
        }
    }, [isOpen, onClose])

    if (!isOpen) return null

    const handleChange = (event) => {
        setForm((currentForm) => ({ ...currentForm, [event.target.name]: event.target.value }))
        setStatus({ type: '', message: '' })
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        setIsSending(true)
        setStatus({ type: '', message: '' })

        const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID
        const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
        const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY

        if (!serviceId || !templateId || !publicKey) {
            setIsSending(false)
            setStatus({ type: 'error', message: 'Email service is not configured yet. Please try again later.' })
            return
        }

        try {
            await emailjs.send(serviceId, templateId, {
                user_name: form.name,
                user_email: form.email,
                editing_category: form.category,
                message: form.project,
                reply_to: form.email,
            }, publicKey)
            setForm(initialForm)
            setStatus({ type: 'success', message: 'Thanks! Your message has been sent.' })
        } catch {
            setStatus({ type: 'error', message: 'Something went wrong while sending your message. Please try again.' })
        } finally {
            setIsSending(false)
        }
    }

    return (
        <div
            className='fixed inset-0 z-[100] flex items-center justify-center p-4'
            role='dialog'
            aria-modal='true'
            aria-labelledby='contact-title'
            onMouseDown={(event) => event.target === event.currentTarget && onClose()}
        >
            <div className='absolute inset-0 bg-black/60 backdrop-blur-sm' onMouseDown={onClose} />
            <div className='glass-modal relative max-h-[calc(100vh-2rem)] w-full max-w-xl overflow-y-auto rounded-3xl p-6 sm:p-8'>
                <div className='mb-6 flex items-start justify-between gap-4'>
                    <div>
                        <p className='mb-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-theme-muted'>Start a project</p>
                        <h2 id='contact-title' className='text-2xl sm:text-3xl font-bold text-theme-primary'>Get in Touch</h2>
                    </div>
                    <button
                        type='button'
                        onClick={onClose}
                        aria-label='Close contact form'
                        className='btn-icon-glass w-9 h-9 rounded-xl shrink-0'
                    >
                        <FiX size={18} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className='space-y-4'>
                    <label className='block text-sm font-medium text-theme-primary'>
                        Name
                        <input className='glass-input mt-1.5 text-sm' type='text' name='name' value={form.name} onChange={handleChange} placeholder='Your name' required />
                    </label>
                    <label className='block text-sm font-medium text-theme-primary'>
                        Email
                        <input className='glass-input mt-1.5 text-sm' type='email' name='email' value={form.email} onChange={handleChange} placeholder='you@example.com' required />
                    </label>
                    <label className='block text-sm font-medium text-theme-primary'>
                        What type of editing do you need?
                        <select className='glass-input mt-1.5 text-sm' name='category' value={form.category} onChange={handleChange} required>
                            <option value='' disabled className='text-slate-900'>Select a category</option>
                            <option value='Video Editing' className='text-slate-900'>Video Editing</option>
                            <option value='Graphic and Layout Design' className='text-slate-900'>Graphic and Layout Design</option>
                            <option value='Sublimation Design' className='text-slate-900'>Sublimation Design</option>
                            <option value='3D Design' className='text-slate-900'>3D Design</option>
                            <option value='Other' className='text-slate-900'>Other</option>
                        </select>
                    </label>
                    <label className='block text-sm font-medium text-theme-primary'>
                        Tell me about your project
                        <textarea className='glass-input mt-1.5 min-h-32 resize-y text-sm' name='project' value={form.project} onChange={handleChange} placeholder='What would you like to create?' required />
                    </label>

                    {status.message && (
                        <p className={`text-sm font-medium ${status.type === 'success' ? 'text-emerald-500' : 'text-rose-400'}`} role='status'>
                            {status.message}
                        </p>
                    )}

                    <button
                        type='submit'
                        disabled={isSending}
                        className='btn-primary w-full rounded-xl px-5 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-60'
                    >
                        {isSending ? 'Sending...' : 'Send Message'}
                    </button>
                </form>
            </div>
        </div>
    )
}

export default ContactModal
