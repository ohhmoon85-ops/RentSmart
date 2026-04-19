import {
  UnitStatus, PaymentStatus,
  UNIT_STATUS_LABELS, PAYMENT_STATUS_LABELS,
} from '@/types'
import { cn } from '@/lib/utils'

const UNIT_STATUS_CLASSES: Record<UnitStatus, string> = {
  occupied: 'bg-teal-50 text-teal-700 border border-teal-200',
  vacant:   'bg-gray-100 text-gray-600 border border-gray-200',
  pending:  'bg-yellow-50 text-yellow-700 border border-yellow-200',
}

const PAYMENT_STATUS_CLASSES: Record<PaymentStatus, string> = {
  paid:    'bg-teal-50 text-teal-700 border border-teal-200',
  pending: 'bg-gray-100 text-gray-600 border border-gray-200',
  overdue: 'bg-red-50 text-red-700 border border-red-200',
  partial: 'bg-orange-50 text-orange-700 border border-orange-200',
}

const CONTRACT_STATUS_CLASSES: Record<string, string> = {
  active:     'bg-teal-50 text-teal-700 border border-teal-200',
  expired:    'bg-gray-100 text-gray-600 border border-gray-200',
  terminated: 'bg-red-50 text-red-700 border border-red-200',
}

const CONTRACT_STATUS_LABELS: Record<string, string> = {
  active:     '활성',
  expired:    '만료',
  terminated: '해지',
}

function Badge({ className, label }: { className: string; label: string }) {
  return (
    <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', className)}>
      {label}
    </span>
  )
}

export function UnitStatusBadge({ status }: { status: string }) {
  const cls   = UNIT_STATUS_CLASSES[status as UnitStatus] ?? UNIT_STATUS_CLASSES.vacant
  const label = UNIT_STATUS_LABELS[status as UnitStatus]  ?? '공실'
  return <Badge className={cls} label={label} />
}

export function PaymentStatusBadge({ status }: { status: string }) {
  const cls   = PAYMENT_STATUS_CLASSES[status as PaymentStatus] ?? PAYMENT_STATUS_CLASSES.pending
  const label = PAYMENT_STATUS_LABELS[status as PaymentStatus]  ?? status
  return <Badge className={cls} label={label} />
}

export function ContractStatusBadge({ status }: { status: string }) {
  const cls   = CONTRACT_STATUS_CLASSES[status] ?? CONTRACT_STATUS_CLASSES.expired
  const label = CONTRACT_STATUS_LABELS[status]  ?? status
  return <Badge className={cls} label={label} />
}
