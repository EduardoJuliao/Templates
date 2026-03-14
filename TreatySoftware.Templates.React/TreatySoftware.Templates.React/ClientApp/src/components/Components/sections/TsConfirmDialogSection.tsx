import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Text, tokens } from '@fluentui/react-components'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'
import { TsConfirmDialog } from '../../Common/TsConfirmDialog'

export function TsConfirmDialogSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()
    const [lastAction, setLastAction] = useState<string | null>(null)

    return (
        <Section title={t('components.sections.tsConfirmDialog')} code={SNIPPETS.tsConfirmDialog} sectionRef={sectionRef}>
            <div className={row.row}>
                <TsConfirmDialog
                    title="Confirm Action"
                    message="Are you sure you want to proceed? This action will be logged."
                    confirmLabel="Yes, proceed"
                    cancelLabel="Cancel"
                    trigger={<Button appearance="primary">Show Confirm Dialog</Button>}
                    onConfirm={() => setLastAction('confirmed')}
                    onCancel={() => setLastAction('cancelled')}
                />

                <TsConfirmDialog
                    title="⚠️ Delete Item"
                    message="This action cannot be undone. The item will be permanently deleted."
                    confirmLabel="Delete"
                    cancelLabel="Cancel"
                    modalType="alert"
                    trigger={<Button appearance="outline" style={{ color: tokens.colorStatusDangerForeground1 }}>Delete (Alert)</Button>}
                    onConfirm={() => setLastAction('deleted')}
                />
            </div>
            {lastAction && (
                <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>
                    Last action: {lastAction}
                </Text>
            )}
        </Section>
    )
}
