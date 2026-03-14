import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { tokens, Text, Button, CompoundButton, ToggleButton } from '@fluentui/react-components'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'

export function ButtonsSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()
    const [toggleChecked, setToggleChecked] = useState(false)

    return (
        <Section title={t('components.sections.buttons')} code={SNIPPETS.buttons} sectionRef={sectionRef}>
            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>
                {t('components.appearances')}
            </Text>
            <div className={row.row}>
                <Button appearance="primary">{t('components.buttons.primary')}</Button>
                <Button appearance="secondary">{t('components.buttons.secondary')}</Button>
                <Button appearance="outline">{t('components.buttons.outline')}</Button>
                <Button appearance="subtle">{t('components.buttons.subtle')}</Button>
                <Button appearance="transparent">{t('components.buttons.transparent')}</Button>
                <Button disabled>{t('components.buttons.disabled')}</Button>
            </div>

            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>
                {t('components.sizes')}
            </Text>
            <div className={row.row}>
                <Button size="small">{t('components.buttons.small')}</Button>
                <Button size="medium">{t('components.buttons.medium')}</Button>
                <Button size="large">{t('components.buttons.large')}</Button>
            </div>

            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>
                {t('components.variants')}
            </Text>
            <div className={row.row}>
                <CompoundButton appearance="primary" secondaryContent={t('components.buttons.compoundSub')}>
                    {t('components.buttons.compound')}
                </CompoundButton>
                <ToggleButton
                    appearance="outline"
                    checked={toggleChecked}
                    onClick={() => setToggleChecked((v) => !v)}
                >
                    {t('components.buttons.toggle')} — {toggleChecked ? 'On' : 'Off'}
                </ToggleButton>
            </div>
        </Section>
    )
}
