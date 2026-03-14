import { useState } from 'react'
import type { ReactNode } from 'react'
import {
    Dialog,
    DialogTrigger,
    DialogSurface,
    DialogBody,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
} from '@fluentui/react-components'

export interface TsModalProps {
    /** Modal header text. */
    title: string
    /** Modal body — any React content (text, forms, data, etc.). */
    children: ReactNode
    /**
     * Element that opens the modal on click (typically a Button).
     * Omit when controlling open state programmatically via open/onOpenChange.
     */
    trigger?: ReactNode
    /** Confirm button label. Defaults to "Confirm". */
    confirmLabel?: string
    /** Cancel button label. Defaults to "Cancel". */
    cancelLabel?: string
    /**
     * Called when the confirm button is clicked.
     * The modal closes immediately after — extend the component if you need async/loading.
     */
    onConfirm?: () => void
    /** Called when the cancel button is clicked. Backdrop and Escape just close silently. */
    onCancel?: () => void
    /**
     * 'modal'     — default, dismissible via backdrop click and Escape key.
     * 'alert'     — blocks backdrop/Escape; use for destructive or critical actions.
     * 'non-modal' — does not block background interaction.
     */
    modalType?: 'modal' | 'alert' | 'non-modal'
    /**
     * Controlled open state.
     * Pair with onOpenChange to drive the modal from outside
     * (e.g. opening it from a different page or after an async operation).
     */
    open?: boolean
    /** Called whenever the modal's open state changes. */
    onOpenChange?: (open: boolean) => void
}

/**
 * TsModal — a reusable modal dialog built on top of Fluent UI v9's Dialog primitives.
 *
 * Two usage patterns:
 *
 *   1. Trigger-based (self-contained)
 *      Pass a `trigger` element; TsModal manages open state internally.
 *
 *   2. Programmatic / controlled
 *      Omit `trigger`; control open state via the `open` and `onOpenChange` props.
 *      Useful when the button that opens the modal lives on a different page or component.
 */
export function TsModal({
    title,
    children,
    trigger,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    onConfirm,
    onCancel,
    modalType = 'modal',
    open: externalOpen,
    onOpenChange: externalOnOpenChange,
}: TsModalProps) {
    const isControlled = externalOpen !== undefined
    const [internalOpen, setInternalOpen] = useState(false)
    const open = isControlled ? externalOpen : internalOpen

    const setOpen = (next: boolean) => {
        if (!isControlled) setInternalOpen(next)
        externalOnOpenChange?.(next)
    }

    const handleConfirm = () => {
        onConfirm?.()
        setOpen(false)
    }

    const handleCancel = () => {
        onCancel?.()
        setOpen(false)
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(_, data) => setOpen(data.open)}
            modalType={modalType}
        >
            {trigger && (
                <DialogTrigger disableButtonEnhancement>
                    {trigger}
                </DialogTrigger>
            )}
            <DialogSurface>
                <DialogBody>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogContent>{children}</DialogContent>
                    <DialogActions>
                        <Button appearance="secondary" onClick={handleCancel}>
                            {cancelLabel}
                        </Button>
                        <Button appearance="primary" onClick={handleConfirm}>
                            {confirmLabel}
                        </Button>
                    </DialogActions>
                </DialogBody>
            </DialogSurface>
        </Dialog>
    )
}
