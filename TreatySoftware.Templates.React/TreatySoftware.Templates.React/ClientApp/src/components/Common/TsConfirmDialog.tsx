import type { ReactElement, ReactNode } from 'react'
import { TsModal } from './TsModal'

export interface TsConfirmDialogProps {
    message: string | ReactNode
    title?: string
    confirmLabel?: string
    cancelLabel?: string
    onConfirm: () => void
    onCancel?: () => void
    trigger: ReactElement
    modalType?: 'modal' | 'alert'
}

export function TsConfirmDialog({
    message,
    title = 'Confirm',
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    onConfirm,
    onCancel,
    trigger,
    modalType = 'modal',
}: TsConfirmDialogProps) {
    return (
        <TsModal
            title={title}
            confirmLabel={confirmLabel}
            cancelLabel={cancelLabel}
            onConfirm={onConfirm}
            onCancel={onCancel}
            trigger={trigger}
            modalType={modalType}
        >
            {message}
        </TsModal>
    )
}
