import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { Button } from '@/components/ui';
import { MOCK_PLANS, MOCK_SUBSCRIPTION, MOCK_BILLING_HISTORY } from '@/mocks/data';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';

export function BillingPage() {
  const subscription = MOCK_SUBSCRIPTION;
  const plans = MOCK_PLANS;
  const history = MOCK_BILLING_HISTORY;

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-text-primary mb-2">Billing</h1>
        <p className="text-sm text-text-muted">Manage your subscription and billing.</p>
      </div>

      {/* Current plan */}
      <div className="rounded-2xl bg-surface-1 border border-border p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-medium text-text-primary">Current plan</h3>
            <p className="text-xs text-text-muted">
              {subscription.plan.name} plan · {subscription.status}
            </p>
          </div>
          <span className="text-2xl font-semibold text-text-primary">
            {formatCurrency(subscription.plan.priceMonthly)}
            <span className="text-xs text-text-muted font-normal ml-1">/mo</span>
          </span>
        </div>
        <p className="text-xs text-text-faint">
          Period: {new Date(subscription.currentPeriodStart).toLocaleDateString()} — {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
        </p>
      </div>

      {/* Plans */}
      <h3 className="text-sm font-medium text-text-primary mb-4">Available plans</h3>
      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        {plans.map((plan, i) => (
          <motion.div
            key={plan.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={cn(
              'rounded-2xl border p-6 flex flex-col',
              plan.highlighted
                ? 'bg-surface-2 border-white/15'
                : 'bg-surface-1 border-border',
            )}
          >
            {plan.highlighted && (
              <span className="self-start px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-white text-black mb-3">
                Popular
              </span>
            )}
            <h4 className="text-base font-semibold text-text-primary mb-1">{plan.name}</h4>
            <p className="text-xs text-text-muted mb-4">{plan.description}</p>
            <div className="mb-6">
              <span className="text-3xl font-semibold text-text-primary">{formatCurrency(plan.priceMonthly)}</span>
              <span className="text-xs text-text-muted ml-1">/mo</span>
            </div>
            <ul className="space-y-2 mb-6 flex-1">
              {plan.features.map((f) => (
                <li key={f.name} className="flex items-center gap-2 text-xs">
                  {f.included ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <X className="w-3.5 h-3.5 text-text-faint shrink-0" />
                  )}
                  <span className={f.included ? 'text-text-secondary' : 'text-text-faint'}>
                    {f.name}{f.limit ? ` (${f.limit})` : ''}
                  </span>
                </li>
              ))}
            </ul>
            <Button
              variant={subscription.planId === plan.id ? 'ghost' : plan.highlighted ? 'primary' : 'outline'}
              size="sm"
              disabled={subscription.planId === plan.id}
              className="w-full"
            >
              {subscription.planId === plan.id ? 'Current plan' : 'Upgrade'}
            </Button>
          </motion.div>
        ))}
      </div>

      {/* Billing history */}
      <h3 className="text-sm font-medium text-text-primary mb-4">Billing history</h3>
      <div className="rounded-xl bg-surface-1 border border-border overflow-hidden">
        <div className="grid grid-cols-[1fr_120px_80px] gap-4 px-5 py-3 border-b border-border text-[10px] font-medium text-text-muted uppercase tracking-wider">
          <span>Description</span>
          <span>Date</span>
          <span>Amount</span>
        </div>
        {history.map((item) => (
          <div key={item.id} className="grid grid-cols-[1fr_120px_80px] gap-4 px-5 py-3 border-b border-border-subtle text-xs">
            <span className="text-text-secondary">{item.description}</span>
            <span className="text-text-muted">{new Date(item.date).toLocaleDateString()}</span>
            <span className="text-text-primary">{formatCurrency(item.amount)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
