import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api, errorText } from '../api/client.js';

const required = (max) => z.string().trim().min(1, 'This field is required').max(max, `Use ${max} characters or fewer`);
const schema = z.object({
  name: required(100), email: z.email('Enter a valid email address'),
  subject: required(200), message: required(5000), website: z.string(),
});

export default function Contact() {
  const [status, setStatus] = useState(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', subject: '', message: '', website: '' },
  });

  async function send(values) {
    setStatus(null);
    try {
      await api.post('/contact', values);
      reset();
      setStatus({ ok: true, text: 'Message sent. Thank you.' });
    } catch (error) {
      setStatus({ ok: false, text: errorText(error) });
    }
  }

  return (
    <section id="contact" className="wrap py-16">
      <h2 className="heading">Contact me</h2>
      <form onSubmit={handleSubmit(send)} noValidate className="mt-6 max-w-xl space-y-4">
        {['name', 'email', 'subject', 'message'].map((key) => {
          const Tag = key === 'message' ? 'textarea' : 'input';
          return (
            <label key={key} className="block font-medium capitalize">{key}
              <Tag {...register(key)} rows={5} type={key === 'email' ? 'email' : undefined} className="field" />
              {errors[key] && <span className="text-sm text-red-600">{errors[key].message}</span>}
            </label>
          );
        })}
        <input {...register('website')} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <button className="btn btn-primary" disabled={isSubmitting}>{isSubmitting ? 'Sending…' : 'Send message'}</button>
        {status && <p role="status" className={status.ok ? 'text-glow' : 'text-red-600'}>{status.text}</p>}
      </form>
    </section>
  );
}
