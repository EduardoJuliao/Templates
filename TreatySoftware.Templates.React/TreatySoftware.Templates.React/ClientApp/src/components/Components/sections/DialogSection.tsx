import { useTranslation } from 'react-i18next'
import { Button } from '@fluentui/react-components'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'
import { TsModal } from '../../Common/TsModal'

export function DialogSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()

    return (
        <Section title={t('components.sections.dialog')} code={SNIPPETS.dialog} sectionRef={sectionRef}>
            <div className={row.row}>
                <TsModal
                    title={t('components.dialog.title')}
                    confirmLabel={t('components.dialog.confirm')}
                    cancelLabel={t('components.dialog.cancel')}
                    trigger={<Button appearance="primary">{t('components.dialog.open')}</Button>}
                >
                    {t('components.dialog.content')}
                </TsModal>
                <TsModal
                    title={t('components.dialog.alertTitle')}
                    confirmLabel={t('components.dialog.delete')}
                    cancelLabel={t('components.dialog.cancel')}
                    modalType="alert"
                    trigger={<Button appearance="outline">{t('components.dialog.alert')}</Button>}
                >
                    {t('components.dialog.alertContent')}
                </TsModal>
            </div>
        </Section>
    )
}
