import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
    tokens, Text, Button, Toaster, Toast, ToastTitle, ToastBody, ToastFooter,
    useToastController, useId, type ToastIntent, type ToastPosition, Select
} from '@fluentui/react-components'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'
import { TsNotify, useTsNotify } from '../../Common/TsNotify'

export function ToastsSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()
    const [toastPosition, setToastPosition] = useState<ToastPosition>('top-end')
    const toasterId = useId('toaster')
    const { dispatchToast } = useToastController(toasterId)
    const tsNotifyId = useId('ts-notify')
    const notify = useTsNotify(tsNotifyId)

    const fireToast = (intent: ToastIntent) => {
        dispatchToast(
            <Toast>
                <ToastTitle>{t(`components.toast.${intent}.title`)}</ToastTitle>
                <ToastBody>{t(`components.toast.${intent}.body`)}</ToastBody>
                <ToastFooter>
                    <Button appearance="transparent" size="small">{t('components.toast.undo')}</Button>
                    <Button appearance="transparent" size="small">{t('components.toast.dismiss')}</Button>
                </ToastFooter>
            </Toast>,
            { intent, position: toastPosition, timeout: 4000, pauseOnHover: true }
        )
    }

    return (
        <Section title={t('components.sections.toasts')} code={SNIPPETS.toasts} sectionRef={sectionRef}>
            <Toaster toasterId={toasterId} />
            <TsNotify id={tsNotifyId} />

            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>
                {t('components.toast.triggerHint')}
            </Text>
            <div className={row.row}>
                <Button appearance="primary" onClick={() => fireToast('success')}>✅ Success</Button>
                <Button appearance="outline" onClick={() => fireToast('error')} style={{ color: tokens.colorStatusDangerForeground1 }}>❌ Error</Button>
                <Button appearance="outline" onClick={() => fireToast('warning')} style={{ color: tokens.colorStatusWarningForeground1 }}>⚠️ Warning</Button>
                <Button appearance="outline" onClick={() => fireToast('info')}>ℹ️ Info</Button>
            </div>

            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>
                {t('components.toast.position')}
            </Text>
            <div className={row.row}>
                {(['top-start', 'top', 'top-end', 'bottom-start', 'bottom', 'bottom-end'] as ToastPosition[]).map(pos => (
                    <Button key={pos} size="small" appearance={toastPosition === pos ? 'primary' : 'outline'} onClick={() => setToastPosition(pos)}>
                        {pos}
                    </Button>
                ))}
            </div>

            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>Using TsNotify (simplified API)</Text>
            <div className={row.row}>
                <Button appearance="primary" onClick={() => notify.success(t('components.toast.success.title'), t('components.toast.success.body'), { position: toastPosition })}>✅ Success</Button>
                <Button appearance="outline" onClick={() => notify.error(t('components.toast.error.title'), t('components.toast.error.body'), { position: toastPosition })} style={{ color: tokens.colorStatusDangerForeground1 }}>❌ Error</Button>
                <Button appearance="outline" onClick={() => notify.warning(t('components.toast.warning.title'), t('components.toast.warning.body'), { position: toastPosition })} style={{ color: tokens.colorStatusWarningForeground1 }}>⚠️ Warning</Button>
                <Button appearance="outline" onClick={() => notify.info(t('components.toast.info.title'), t('components.toast.info.body'), { position: toastPosition })}>ℹ️ Info</Button>
            </div>
        </Section>
    )
}
