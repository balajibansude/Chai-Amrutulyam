import { CreditCard, Database, MessageCircle, RotateCcw, Save, Truck } from 'lucide-react';
import { useState } from 'react';
import { Panel, Switch } from '../../components/admin/AdminUI';
import { TextField } from '../../components/common/Field';
import { ConfirmDialog } from '../../components/common/Modal';
import { useOrders, useProducts, useSettings, useStore } from '../../hooks/useStore';
import { ui } from '../../hooks/useUI';
import { WHATSAPP_PROVIDER } from '../../services/notificationService';
import { paymentOptions } from '../../services/paymentService';
import { resetDemoData, write } from '../../services/storage';
import { cx, money } from '../../utils/format';

export default function SettingsPage() {
  const settings = useSettings();
  const orders = useOrders();
  const products = useProducts();
  const users = useStore('users');
  const [threshold, setThreshold] = useState(String(settings.freeDeliveryThreshold));
  const [fee, setFee] = useState(String(settings.deliveryFee));
  const [confirmReset, setConfirmReset] = useState(false);

  const saveDelivery = () => {
    const t = Math.max(0, Math.round(Number(threshold)));
    const f = Math.max(0, Math.round(Number(fee)));
    write('settings', { ...settings, freeDeliveryThreshold: t, deliveryFee: f });
    ui.toast({ title: 'Delivery settings saved', description: `${money(f)} below ${money(t)}`, tone: 'success' });
  };

  const live = orders.filter((o) => o.source === 'live').length;

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Panel title="Delivery" description="Applies to every new cart immediately">
        <div className="flex items-start gap-3 rounded-xl bg-cream/50 p-4 text-sm text-forest">
          <Truck size={18} className="mt-0.5 text-gold" />
          Customers pay {money(settings.deliveryFee)} delivery on orders below {money(settings.freeDeliveryThreshold)}.
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <TextField label="Free delivery from (₹)" type="number" min={0} value={threshold} onChange={(e) => setThreshold(e.target.value)} />
          <TextField label="Delivery fee (₹)" type="number" min={0} value={fee} onChange={(e) => setFee(e.target.value)} />
        </div>
        <button onClick={saveDelivery} className="btn btn-primary mt-5 py-2.5 text-xs">
          <Save size={14} /> Save delivery settings
        </button>
      </Panel>

      <Panel title="WhatsApp notifications" description="Order confirmations and status updates">
        <div className="flex items-center justify-between gap-4 rounded-xl border border-line p-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#e7f1ea] text-tea">
              <MessageCircle size={18} />
            </span>
            <div>
              <p className="text-sm font-semibold text-forest">Send customer updates</p>
              <p className="text-xs text-muted">Simulated — logged on each order</p>
            </div>
          </div>
          <Switch
            checked={settings.whatsappNotifications}
            onChange={(v) => write('settings', { ...settings, whatsappNotifications: v })}
            label="Toggle WhatsApp notifications"
          />
        </div>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Provider</dt>
            <dd className="text-right text-forest">{WHATSAPP_PROVIDER}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Status</dt>
            <dd>
              <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#8a6420]">Sandbox / not connected</span>
            </dd>
          </div>
        </dl>
        <p className="mt-4 text-xs leading-relaxed text-muted">
          Integration point: <code className="rounded bg-cream px-1">src/services/notificationService.ts</code>. Connect the Meta WhatsApp Cloud API through a server endpoint so the access token is never exposed in the browser.
        </p>
      </Panel>

      <Panel title="Payments" description="Checkout payment methods">
        <ul className="space-y-3">
          {paymentOptions.map((o) => (
            <li key={o.id} className="flex items-center justify-between gap-4 rounded-xl border border-line p-4">
              <div className="flex items-center gap-3">
                <span className={cx('grid h-10 w-10 place-items-center rounded-full', o.available ? 'bg-gold/15 text-gold' : 'bg-cream text-muted')}>
                  <CreditCard size={17} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-forest">{o.label}</p>
                  <p className="text-xs text-muted">{o.description}</p>
                </div>
              </div>
              <span className={cx('rounded-full px-2.5 py-0.5 text-[11px] font-semibold', o.available ? 'bg-tea/10 text-tea' : 'bg-terracotta/10 text-terracotta')}>{o.available ? 'Active' : 'Coming soon'}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-muted">
          Integration point: <code className="rounded bg-cream px-1">src/services/paymentService.ts</code>
        </p>
      </Panel>

      <Panel title="Demo data" description="Everything is stored in this browser’s LocalStorage">
        <dl className="grid grid-cols-3 gap-3 text-center">
          {[
            ['Products', products.length],
            ['Accounts', users.length],
            ['Orders', `${live} live`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-cream/60 p-3">
              <dt className="font-sans text-[10px] font-semibold tracking-[0.14em] text-muted uppercase">{k}</dt>
              <dd className="mt-1 font-display text-2xl text-forest">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs text-muted">Plus {orders.length - live} seeded demo orders used to populate charts for presentations.</p>
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-dashed border-terracotta/40 bg-terracotta/5 p-4">
          <Database size={18} className="mt-0.5 shrink-0 text-terracotta" />
          <div className="text-sm">
            <p className="font-semibold text-forest">Reset demo data</p>
            <p className="text-xs text-muted">Restores the original 8 products, demo accounts and demo orders. Live orders, registrations and carts in this browser are removed.</p>
            <button onClick={() => setConfirmReset(true)} className="btn mt-3 bg-terracotta py-2 text-xs text-ivory hover:bg-[#8f4c31]">
              <RotateCcw size={13} /> Reset demo data
            </button>
          </div>
        </div>
      </Panel>

      <ConfirmDialog
        open={confirmReset}
        title="Reset all demo data?"
        message="This restores the catalogue, demo accounts and seeded orders, and removes every live order, registration and cart stored in this browser. You will stay signed in as admin."
        confirmLabel="Reset everything"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetDemoData({ keepSession: true });
          setConfirmReset(false);
          setThreshold('599');
          setFee('40');
          ui.toast({ title: 'Demo data restored', tone: 'success' });
        }}
      />
    </div>
  );
}
