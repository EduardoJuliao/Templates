import React from 'react'
import { useTranslation } from 'react-i18next'
import { InfoLabel, InfoButton, Field, Input, Text, tokens } from '@fluentui/react-components'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'

export function InfoLabelSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()

    return (
        <Section title={t('components.sections.infoLabel')} code={SNIPPETS.infoLabel} sectionRef={sectionRef}>
            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>InfoLabel — label with built-in info popover</Text>
            <div className={row.column}>
                <Field label={<InfoLabel info="This field requires your full legal name as it appears on your ID.">Full Name</InfoLabel>}>
                    <Input placeholder="Enter your full name" />
                </Field>

                <Field label={<InfoLabel info="Your email will only be used for account notifications." required>Email Address</InfoLabel>}>
                    <Input type="email" placeholder="you@example.com" />
                </Field>

                <Field label={<InfoLabel info="Password must be at least 8 characters with a number and symbol." size="large">Password</InfoLabel>}>
                    <Input type="password" placeholder="Enter password" />
                </Field>
            </div>

            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>Standalone InfoButton</Text>
            <div className={row.row}>
                <Text>API endpoint</Text>
                <InfoButton content="The base URL for all API requests. Do not include a trailing slash." />
            </div>
        </Section>
    )
}
