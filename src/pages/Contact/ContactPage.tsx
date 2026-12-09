import { AnimatePresence, motion } from 'motion/react';
import { Check, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { TextField } from '../../components/common/Field';
import { EASE, Reveal, RevealImage } from '../../components/common/Motion';
import { PageHeader } from '../../components/common/PageHeader';
import { isEmail, type Errors } from '../../utils/validation';

interface Form {
  name: string;
  email: string;
  message: string;
}

export default function ContactPage() {
  const [form, setForm] = useState<Form>({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState<Errors<Form>>({});
  const [sent, setSent] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er: Errors<Form> = {};
    if (!form.name.trim()) er.name = 'Please tell us your name';
    if (!isEmail(form.email)) er.email = 'Enter a valid email address';
    if (form.message.trim().length < 10) er.message = 'A few more words, please (10+ characters)';
    setErrors(er);
    if (!Object.keys(er).length) setSent(true);
  };

  const details = [
    { icon: Mail, label: 'Email', value: 'Email to be added' },
    { icon: Phone, label: 'Phone / WhatsApp', value: '+91 XXXXX XXXXX' },
    { icon: MapPin, label: 'Studio', value: 'Address to be added' },
    { icon: Clock, label: 'Hours', value: 'Mon – Sat · 10am – 7pm' },
  ];

  return (
    <>
      <PageHeader eyebrow="Get in touch" title={'Let’s talk over _chai._'} crumbs={[{ label: 'Home', to: '/' }, { label: 'Contact' }]} intro="Questions about a blend, bulk orders for your café or office, or simply a hello — we’d love to hear from you." />
      <section className="shell grid gap-14 pt-14 pb-28 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <RevealImage src="/images/darjeeling-2.jpg" alt="A teapot and cup of tea on a wooden tray" className="aspect-[5/4] rounded-[6px]" />
          <dl className="mt-10 grid gap-6 sm:grid-cols-2">
            {details.map(({ icon: Icon, label, value }, i) => (
              <Reveal key={label} delay={i * 0.06} className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold/40 text-gold">
                  <Icon size={17} />
                </span>
                <div>
                  <dt className="font-sans text-[11px] font-semibold tracking-[0.18em] text-muted uppercase">{label}</dt>
                  <dd className="mt-1 text-forest">{value}</dd>
                </div>
              </Reveal>
            ))}
          </dl>
          <p className="mt-6 text-xs text-muted">Contact details are placeholders for this demo.</p>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <AnimatePresence mode="wait">
            {sent ? (
              <motion.div key="ok" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease: EASE }} className="rounded-[6px] bg-forest p-10 text-ivory">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-gold text-forest-deep">
                  <Check />
                </span>
                <h2 className="mt-6 text-4xl">Thank you, {form.name.split(' ')[0]}.</h2>
                <p className="mt-3 text-ivory/70">Your message has been noted. In this demo nothing is sent — in production this form would reach the team’s inbox.</p>
                <button onClick={() => { setSent(false); setForm({ name: '', email: '', message: '' }); }} className="btn btn-light mt-8">
                  Send another message
                </button>
              </motion.div>
            ) : (
              <motion.form key="form" onSubmit={submit} noValidate className="space-y-5" exit={{ opacity: 0, y: -10 }}>
                <h2 className="text-4xl text-forest">Send us a note</h2>
                <div className="grid gap-5 sm:grid-cols-2">
                  <TextField label="Your name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
                  <TextField label="Email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
                </div>
                <div>
                  <label htmlFor="msg" className="field-label">
                    Message <span className="text-terracotta">*</span>
                  </label>
                  <textarea id="msg" rows={6} className="field resize-none" aria-invalid={!!errors.message} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                  {errors.message && <p className="field-error">{errors.message}</p>}
                </div>
                <button className="btn btn-primary">
                  Send message <Send size={15} className="btn-arrow" />
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </section>
    </>
  );
}
