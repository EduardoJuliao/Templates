import {
    Toaster,
    Toast,
    ToastTitle,
    ToastBody,
    useToastController,
    type ToastIntent,
    type ToastPosition,
} from '@fluentui/react-components'

export interface TsNotifyCallOptions {
    /** Override the default 4000 ms auto-dismiss timeout for this notification. */
    timeout?: number
    /**
     * Override the position for this notification.
     * Useful when a single component uses one notify instance but needs
     * different positions for different events.
     */
    position?: ToastPosition
}

interface TsNotifyProps {
    /**
     * Stable ID shared with useTsNotify.
     * Generate with: const id = useId('notify')  from @fluentui/react-components
     */
    id: string
    /** Default position for all toasts from this instance. Defaults to 'top-end'. */
    position?: ToastPosition
}

/**
 * TsNotify — renders the Toaster. Place it once in the component tree that needs
 * notifications (near the root of a page or at the app level).
 *
 * Pair with useTsNotify(id) using the same id.
 *
 * @example
 * const notifyId = useId('notify')
 *
 * // In JSX (once per component tree):
 * <TsNotify id={notifyId} />
 *
 * // Then dispatch from anywhere:
 * const notify = useTsNotify(notifyId)
 * notify.success('Saved!', 'Your changes have been persisted.')
 */
export function TsNotify({ id, position = 'top-end' }: TsNotifyProps) {
    return <Toaster toasterId={id} position={position} pauseOnHover timeout={4000} />
}

/**
 * useTsNotify — returns typed notify functions that dispatch Fluent UI toasts.
 *
 * @param id - The same id passed to <TsNotify id={id} />
 *
 * @example
 * const notifyId = useId('notify')
 * const notify = useTsNotify(notifyId)
 *
 * notify.success('Saved!')
 * notify.error('Failed', 'Something went wrong.')
 * notify.warning('Heads up', 'This may have side effects.', { position: 'bottom-end' })
 * notify.info('FYI', 'Here is some context.')
 */
export function useTsNotify(id: string) {
    const { dispatchToast } = useToastController(id)

    const fire = (
        intent: ToastIntent,
        title: string,
        body?: string,
        opts?: TsNotifyCallOptions,
    ) => {
        dispatchToast(
            <Toast>
                <ToastTitle>{title}</ToastTitle>
                {body && <ToastBody>{body}</ToastBody>}
            </Toast>,
            {
                intent,
                timeout: opts?.timeout ?? 4000,
                pauseOnHover: true,
                position: opts?.position,
            },
        )
    }

    return {
        success: (title: string, body?: string, opts?: TsNotifyCallOptions) =>
            fire('success', title, body, opts),
        error: (title: string, body?: string, opts?: TsNotifyCallOptions) =>
            fire('error', title, body, opts),
        warning: (title: string, body?: string, opts?: TsNotifyCallOptions) =>
            fire('warning', title, body, opts),
        info: (title: string, body?: string, opts?: TsNotifyCallOptions) =>
            fire('info', title, body, opts),
    }
}
