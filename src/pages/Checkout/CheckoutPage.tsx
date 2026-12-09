import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Banknote, Check, CreditCard, LoaderCircle, Lock, MapPin, ShoppingBag, User } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { OrderSummary } from '../../components/checkout/OrderSummary';
import { SelectField, TextField } from '../../components/common/Field';
import { EASE } from '../../components/common/Motion';
import { Breadcrumbs } from '../../components/common/PageHeader';
import { INDIAN_STATES } from '../../data/content';
import { useCart, useSession } from '../../hooks/useStore';
import { orderService } from '../../services/orderService';
import { paymentOptions } from '../../services/paymentService';
import type { PaymentMethod } from '../../types';
import { cx, money } from '../../utils/format';
import { isEmail, isIndianMobile, isPin, normaliseMobile, required, type Errors } from '../../utils/validation';

interface FormState {
  name: string;
  email: string;
  phone: string;
  house: string;
  street: string;
  landmark: string;
  city: string;
  state: string;
  pin: string;
}

const STEPS = [
  { id: 0, label: 'Contact', icon: User, fields: ['name', 'email', 'phone'] as const },
  { id: 1, label: 'Delivery', icon: MapPin, fields: ['house', 'street', 'landmark', 'city', 'state', 'pin'] as const },
  { id: 2, label: 'Payment', icon: CreditCard, fields: [] as const },
];

function validate(f: FormState, fields: readonly (keyof FormState)[]): Errors<FormState> {
  const e: Errors<FormState> = {};
  const check = (k: keyof FormState, msg: string | undefined) => {
    if (fields.includes(k) && msg) e[k] = msg;
  };
  check('name', required(f.name, 'Full name') ?? (f.name.trim().length < 3 ? 'Please enter your full name' : undefined));
  check('email', required(f.email, 'Email') ?? (!isEmail(f.email) ? 'Enter a valid email address' : undefined));
  check('phone', required(f.phone, 'Mobile number') ?? (!isIndianMobile(f.phone) ? 'Enter a valid 10-digit Indian mobile number' : undefined));
  check('house', required(f.house, 'House / flat number'));
  check('street', required(f.street, 'Street / area'));
  check('city', required(f.city, 'City'));
  check('state', required(f.state, 'State'));
  check('pin', required(f.pin, 'PIN code') ?? (!isPin(f.pin) ? 'Enter a valid 6-digit PIN code' : undefined));
  return e;
}

export default function CheckoutPage() {
  const cart = useCart();
  const session = useSession();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [payment, setPayment] = useState<PaymentMethod>('cod');
  const [placing, setPlacing] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [errors, setErrors] = useState<Errors<FormState>>({});
  const [form, setForm] = useState<FormState>({
    name: session?.name ?? '',
    email: session?.email ?? '',
    phone: session?.phone ?? '',
    house: '',
    street: '',
    landmark: '',
    city: '',
    state: '',
    pin: '',
  });

  if (!cart.lines.length && !placing) return <Navigate to="/cart" replace />;

  const set = (k: keyof FormState) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const goTo = (n: number) => {
    setDir(n > step ? 1 : -1);
    setStep(n);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const next = (e: FormEvent) => {
    e.preventDefault();
    const errs = validate(form, STEPS[step].fields);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    goTo(step + 1);
  };

  const place = async () => {
    const errs = validate(form, [...STEPS[0].fields, ...STEPS[1].fields]);
    if (Object.keys(errs).length) {
      setErrors(errs);
      goTo(errs.name || errs.email || errs.phone ? 0 : 1);
      return;
    }
    setPlacing(true);
    setSubmitError('');
    try {
      await new Promise((r) => setTimeout(r, 1100)); // let the "brewing" moment breathe
      const order = await orderService.place({
        customer: { name: form.name.trim(), email: form.email.trim().toLowerCase(), phone: normaliseMobile(form.phone) },
        address: { house: form.house.trim(), street: form.street.trim(), landmark: form.landmark.trim(), city: form.city.trim(), state: form.state, pin: form.pin.trim() },
        payment,
      });
      navigate(`/order/${order.id}`, { replace: true });
    } catch (err) {
      setPlacing(false);
      setSubmitError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  };

  const unavailable = cart.lines.some((l) => !l.product.available);

  return (
    <section className="shell pt-28 pb-28 lg:pt-36">
      <Breadcrumbs items={[{ label: 'Bag', to: '/cart' }, { label: 'Checkout' }]} />
      <div className="mt-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <h1 className="display-md text-forest">
          Checkout<span className="text-gold">.</span>
        </h1>
        {!session && (
          <p className="text-sm text-muted">
            Have an account?{' '}
            <Link to="/login?redirect=/checkout" className="link-line font-semibold text-forest">
              Sign in
            </Link>{' '}
            for faster checkout.
          </p>
        )}
      </div>

      {/* Stepper */}
      <ol className="mt-10 grid grid-cols-3 gap-2 sm:gap-4" aria-label="Checkout progress">
        {STEPS.map((s) => {
          const done = step > s.id;
          const current = step === s.id;
          return (
            <li key={s.id}>
              <button disabled={s.id > step || placing} onClick={() => goTo(s.id)} className="group w-full text-left disabled:cursor-default" aria-current={current ? 'step' : undefined}>
                <div className="relative h-[2px] overflow-hidden rounded-full bg-line">
                  <motion.span className="absolute inset-y-0 left-0 bg-forest" initial={false} animate={{ width: done || current ? '100%' : '0%' }} transition={{ duration: 0.7, ease: EASE }} />
                </div>
                <div className="mt-3 flex items-center gap-2.5">
                  <span className={cx('grid h-7 w-7 place-items-center rounded-full text-[11px] font-bold transition-colors duration-500', done ? 'bg-gold text-forest-deep' : current ? 'bg-forest text-ivory' : 'bg-cream text-muted')}>
                    {done ? <Check size={13} /> : s.id + 1}
                  </span>
                  <span className={cx('text-xs font-semibold tracking-[0.14em] uppercase sm:text-[13px]', current ? 'text-forest' : 'text-muted')}>{s.label}</span>
                </div>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-12 grid gap-12 lg:grid-cols-12">
        <div className="relative lg:col-span-7">
          <AnimatePresence mode="wait" custom={dir}>
            <motion.div
              key={step}
              custom={dir}
              initial={{ opacity: 0, x: dir * 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: dir * -40 }}
              transition={{ duration: 0.45, ease: EASE }}
            >
              {step === 0 && (
                <form onSubmit={next} noValidate>
                  <StepTitle n="01" title="Contact details" copy="We’ll use these to confirm your order and keep you updated on WhatsApp." />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <TextField className="sm:col-span-2" label="Full name" required autoComplete="name" value={form.name} onChange={set('name')} error={errors.name} />
                    <TextField label="Email" type="email" required autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} />
                    <TextField label="Mobile number" type="tel" required autoComplete="tel-national" inputMode="numeric" maxLength={14} placeholder="98XXXXXXXX" value={form.phone} onChange={set('phone')} error={errors.phone} hint="10-digit Indian mobile number" />
                  </div>
                  <StepNav>
                    <Link to="/cart" className="flex items-center gap-2 text-sm text-muted hover:text-forest">
                      <ArrowLeft size={15} /> Back to bag
                    </Link>
                    <button className="btn btn-primary">
                      Continue to delivery <ArrowRight size={16} className="btn-arrow" />
                    </button>
                  </StepNav>
                </form>
              )}

              {step === 1 && (
                <form onSubmit={next} noValidate>
                  <StepTitle n="02" title="Delivery address" copy="Where should we send your tea?" />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <TextField label="House / Flat no." required autoComplete="address-line1" value={form.house} onChange={set('house')} error={errors.house} />
                    <TextField label="Street / Area" required autoComplete="address-line2" value={form.street} onChange={set('street')} error={errors.street} />
                    <TextField className="sm:col-span-2" label="Landmark" placeholder="Optional" value={form.landmark} onChange={set('landmark')} />
                    <TextField label="City" required autoComplete="address-level2" value={form.city} onChange={set('city')} error={errors.city} />
                    <SelectField label="State" required value={form.state} onChange={set('state')} error={errors.state}>
                      <option value="">Select state</option>
                      {INDIAN_STATES.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </SelectField>
                    <TextField label="PIN code" required inputMode="numeric" maxLength={6} autoComplete="postal-code" value={form.pin} onChange={set('pin')} error={errors.pin} />
                  </div>
                  <StepNav>
                    <button type="button" onClick={() => goTo(0)} className="flex items-center gap-2 text-sm text-muted hover:text-forest">
                      <ArrowLeft size={15} /> Contact
                    </button>
                    <button className="btn btn-primary">
                      Continue to payment <ArrowRight size={16} className="btn-arrow" />
                    </button>
                  </StepNav>
                </form>
              )}

              {step === 2 && (
                <div>
                  <StepTitle n="03" title="Payment & review" copy="Choose how you’d like to pay, then review your details." />
                  <fieldset className="space-y-3">
                    <legend className="sr-only">Payment method</legend>
                    {paymentOptions.map((o) => (
                      <label
                        key={o.id}
                        className={cx(
                          'relative flex items-center gap-4 rounded-2xl border p-5 transition',
                          !o.available ? 'cursor-not-allowed border-dashed border-line opacity-70' : payment === o.id ? 'cursor-pointer border-forest bg-forest/[0.03] shadow-[0_0_0_3px_rgba(23,63,50,0.08)]' : 'cursor-pointer border-line hover:border-sand',
                        )}
                      >
                        <input type="radio" name="payment" className="sr-only" disabled={!o.available} checked={payment === o.id} onChange={() => setPayment(o.id)} />
                        <span className={cx('grid h-12 w-12 place-items-center rounded-full', o.available ? 'bg-gold/15 text-gold' : 'bg-cream text-muted')}>
                          {o.id === 'cod' ? <Banknote size={20} /> : <CreditCard size={20} />}
                        </span>
                        <span className="flex-1">
                          <span className="flex items-center gap-2 font-semibold text-forest">
                            {o.label}
                            {!o.available && <span className="chip bg-terracotta/10 text-[9px] text-terracotta">Coming soon</span>}
                          </span>
                          <span className="text-sm text-muted">{o.description}</span>
                        </span>
                        <span className={cx('grid h-5 w-5 place-items-center rounded-full border-2', payment === o.id && o.available ? 'border-forest' : 'border-line')}>
                          {payment === o.id && o.available && <motion.span layoutId="radio" className="h-2.5 w-2.5 rounded-full bg-forest" />}
                        </span>
                      </label>
                    ))}
                  </fieldset>

                  <div className="mt-8 grid gap-4 sm:grid-cols-2">
                    <ReviewBlock title="Contact" onEdit={() => goTo(0)}>
                      <p className="font-semibold text-forest">{form.name}</p>
                      <p>{form.email}</p>
                      <p>+91 {normaliseMobile(form.phone)}</p>
                    </ReviewBlock>
                    <ReviewBlock title="Deliver to" onEdit={() => goTo(1)}>
                      <p>
                        {form.house}, {form.street}
                      </p>
                      {form.landmark && <p>{form.landmark}</p>}
                      <p>
                        {form.city}, {form.state} — {form.pin}
                      </p>
                    </ReviewBlock>
                  </div>

                  <AnimatePresence>
                    {(submitError || unavailable) && (
                      <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-6 rounded-xl border border-terracotta/30 bg-terracotta/5 p-4 text-sm text-terracotta" role="alert">
                        {submitError || 'One or more items in your bag are currently unavailable. Please remove them to continue.'}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  <StepNav>
                    <button type="button" onClick={() => goTo(1)} className="flex items-center gap-2 text-sm text-muted hover:text-forest" disabled={placing}>
                      <ArrowLeft size={15} /> Delivery
                    </button>
                    <motion.button whileTap={{ scale: 0.97 }} onClick={place} disabled={placing || unavailable} className="btn btn-primary min-w-[220px] py-4">
                      <AnimatePresence mode="wait" initial={false}>
                        {placing ? (
                          <motion.span key="l" className="flex items-center gap-2" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                            <LoaderCircle size={17} className="animate-spin" /> Brewing your order…
                          </motion.span>
                        ) : (
                          <motion.span key="p" className="flex items-center gap-2" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                            <Lock size={15} /> Place order · {money(cart.total)}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  </StepNav>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <aside className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <OrderSummary cart={cart} />
            <p className="mt-4 flex items-center justify-center gap-2 text-xs text-muted">
              <ShoppingBag size={13} /> Demo store — no real payment is taken.
            </p>
          </div>
        </aside>
      </div>

      {/* Full-screen brewing overlay while the order is placed */}
      <AnimatePresence>
        {placing && (
          <motion.div className="fixed inset-0 z-[85] grid place-items-center bg-ivory/80 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="text-center">
              <motion.div className="mx-auto h-20 w-20 rounded-full border-2 border-gold/30 border-t-gold" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.1, ease: 'linear' }} />
              <p className="mt-6 font-display text-3xl text-forest">Brewing your order…</p>
              <p className="mt-1 text-sm text-muted">Just a moment</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function StepTitle({ n, title, copy }: { n: string; title: string; copy: string }) {
  return (
    <div className="mb-8">
      <span className="font-display text-xl text-gold italic">{n}</span>
      <h2 className="mt-1 text-4xl text-forest">{title}</h2>
      <p className="mt-2 text-sm text-muted">{copy}</p>
    </div>
  );
}

function StepNav({ children }: { children: React.ReactNode }) {
  return <div className="mt-10 flex flex-col-reverse items-stretch justify-between gap-4 border-t border-line pt-8 sm:flex-row sm:items-center">{children}</div>;
}

function ReviewBlock({ title, onEdit, children }: { title: string; onEdit: () => void; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-line p-5 text-sm leading-relaxed text-muted">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">{title}</span>
        <button onClick={onEdit} className="link-line text-xs font-semibold text-forest">
          Edit
        </button>
      </div>
      {children}
    </div>
  );
}
