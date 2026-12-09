import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, LoaderCircle, ShieldCheck, User } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Wordmark } from '../../components/common/Brand';
import { TextField } from '../../components/common/Field';
import { EASE, SplitWords } from '../../components/common/Motion';
import { DEMO_CREDENTIALS } from '../../data/seed';
import { useSession } from '../../hooks/useStore';
import { ui } from '../../hooks/useUI';
import { authService } from '../../services/authService';
import { cx } from '../../utils/format';
import { isEmail, isIndianMobile, normaliseMobile, type Errors } from '../../utils/validation';

type Mode = 'login' | 'register';

interface Form {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirm: string;
}

export default function AuthPage({ mode: initial }: { mode: Mode }) {
  const [mode, setMode] = useState<Mode>(initial);
  const [form, setForm] = useState<Form>({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState<Errors<Form>>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const session = useSession();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get('redirect');

  if (session && !busy) return <Navigate to={session.role === 'admin' ? '/admin' : redirect || '/account'} replace />;

  const set = (k: keyof Form) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
    setFormError('');
  };

  const switchMode = (m: Mode) => {
    setMode(m);
    setErrors({});
    setFormError('');
    window.history.replaceState(null, '', m === 'login' ? `/login${window.location.search}` : `/register${window.location.search}`);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const er: Errors<Form> = {};
    if (!isEmail(form.email)) er.email = 'Enter a valid email address';
    if (form.password.length < (mode === 'register' ? 6 : 1)) er.password = mode === 'register' ? 'Use at least 6 characters' : 'Enter your password';
    if (mode === 'register') {
      if (form.name.trim().length < 2) er.name = 'Please enter your name';
      if (form.phone && !isIndianMobile(form.phone)) er.phone = 'Enter a valid 10-digit mobile number';
      if (form.confirm !== form.password) er.confirm = 'Passwords do not match';
    }
    setErrors(er);
    if (Object.keys(er).length) return;

    setBusy(true);
    await new Promise((r) => setTimeout(r, 550));
    try {
      const user =
        mode === 'login'
          ? authService.login(form.email, form.password)
          : authService.register({ name: form.name, email: form.email, phone: form.phone ? normaliseMobile(form.phone) : '', password: form.password });
      ui.toast({ title: mode === 'login' ? `Welcome back, ${user.name.split(' ')[0]}` : `Welcome, ${user.name.split(' ')[0]}`, description: mode === 'register' ? 'Your account is ready.' : undefined, tone: 'success' });
      navigate(user.role === 'admin' ? '/admin' : redirect || '/account', { replace: true });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Something went wrong');
      setBusy(false);
    }
  };

  const fill = (role: 'customer' | 'admin') => {
    setMode('login');
    setForm((f) => ({ ...f, ...DEMO_CREDENTIALS[role] }));
    setErrors({});
    setFormError('');
  };

  return (
    <div className="grid min-h-[100svh] bg-ivory lg:grid-cols-2">
      {/* Visual side */}
      <div className="grain relative hidden overflow-hidden bg-forest-deep lg:block">
        <motion.img src="/images/masala-1.jpg" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-70" initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 2.4, ease: EASE }} />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-deep via-forest-deep/40 to-forest-deep/20" />
        <div className="relative z-10 flex h-full flex-col justify-between p-12 text-ivory">
          <Wordmark tone="light" />
          <div>
            <SplitWords as="p" immediate text={'“Chai is not a drink.\nIt is a _conversation._”'} className="font-display text-5xl leading-[1.05] xl:text-6xl" delay={0.3} />
            <p className="mt-6 text-sm tracking-[0.2em] text-gold-soft uppercase">A proverb from every Indian kitchen</p>
          </div>
        </div>
      </div>

      {/* Form side */}
      <div className="flex flex-col px-5 py-8 sm:px-12 lg:px-16 xl:px-24">
        <div className="flex items-center justify-between">
          <span className="lg:hidden">
            <Wordmark />
          </span>
          <Link to="/" className="ml-auto flex items-center gap-2 text-sm text-muted transition hover:text-forest">
            <ArrowLeft size={15} /> Back to store
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
          <LayoutGroup>
            <div className="relative grid grid-cols-2 rounded-full bg-cream p-1" role="tablist">
              {(['login', 'register'] as Mode[]).map((m) => (
                <button key={m} role="tab" aria-selected={mode === m} onClick={() => switchMode(m)} className={cx('relative rounded-full py-2.5 text-sm font-semibold transition-colors', mode === m ? 'text-ivory' : 'text-forest')}>
                  {mode === m && <motion.span layoutId="auth-tab" className="absolute inset-0 rounded-full bg-forest" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                  <span className="relative">{m === 'login' ? 'Sign in' : 'Create account'}</span>
                </button>
              ))}
            </div>
          </LayoutGroup>

          <AnimatePresence mode="wait">
            <motion.div key={mode} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4, ease: EASE }}>
              <h1 className="mt-10 font-display text-5xl text-forest">{mode === 'login' ? 'Welcome back.' : 'Join the circle.'}</h1>
              <p className="mt-2 text-muted">{mode === 'login' ? 'Sign in to track orders and check out faster.' : 'Create an account to save your details and follow your orders.'}</p>

              <form onSubmit={submit} noValidate className="mt-8 space-y-5">
                {mode === 'register' && (
                  <>
                    <TextField label="Full name" autoComplete="name" value={form.name} onChange={set('name')} error={errors.name} required />
                    <TextField label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="Optional" value={form.phone} onChange={set('phone')} error={errors.phone} />
                  </>
                )}
                <TextField label="Email" type="email" autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} required />
                <div className="relative">
                  <TextField label="Password" type={show ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={form.password} onChange={set('password')} error={errors.password} required />
                  <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute top-[38px] right-3 grid h-8 w-8 place-items-center rounded-full text-muted hover:text-forest">
                    {show ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {mode === 'register' && <TextField label="Confirm password" type={show ? 'text' : 'password'} autoComplete="new-password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} required />}

                <AnimatePresence>
                  {formError && (
                    <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="rounded-xl bg-terracotta/8 px-4 py-3 text-sm text-terracotta" role="alert">
                      {formError}
                    </motion.p>
                  )}
                </AnimatePresence>

                <button className="btn btn-primary w-full py-4" disabled={busy}>
                  {busy ? <LoaderCircle size={17} className="animate-spin" /> : null}
                  {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
                  {!busy && <ArrowRight size={16} className="btn-arrow" />}
                </button>
              </form>
            </motion.div>
          </AnimatePresence>

          {/* Demo accounts */}
          <div className="mt-10 rounded-2xl border border-dashed border-gold/50 bg-gold/5 p-5">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#8a6420] uppercase">Demo accounts — tap to fill</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <button type="button" onClick={() => fill('customer')} className="flex items-center gap-3 rounded-xl bg-ivory p-3 text-left transition hover:shadow-md">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-cream text-forest">
                  <User size={16} />
                </span>
                <span className="min-w-0 text-xs">
                  <span className="block font-semibold text-forest">Customer</span>
                  <span className="block truncate text-muted">customer123</span>
                </span>
              </button>
              <button type="button" onClick={() => fill('admin')} className="flex items-center gap-3 rounded-xl bg-ivory p-3 text-left transition hover:shadow-md">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-forest text-gold">
                  <ShieldCheck size={16} />
                </span>
                <span className="min-w-0 text-xs">
                  <span className="block font-semibold text-forest">Super Admin</span>
                  <span className="block truncate text-muted">admin123</span>
                </span>
              </button>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-muted">Demonstration only: accounts are stored in this browser’s LocalStorage and are not secure.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
