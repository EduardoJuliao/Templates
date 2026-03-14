import React from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Text, tokens } from '@fluentui/react-components'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'

export function LinkTextSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()

    return (
        <Section title={t('components.sections.linkText')} code={SNIPPETS.linkText} sectionRef={sectionRef}>
            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>Text sizes</Text>
            <div className={row.column}>
                <Text size={100}>Size 100 — Caption</Text>
                <Text size={200}>Size 200 — Caption 2</Text>
                <Text size={300}>Size 300 — Body Small</Text>
                <Text size={400}>Size 400 — Body (default)</Text>
                <Text size={500}>Size 500 — Body Large</Text>
                <Text size={600}>Size 600 — Subtitle 2</Text>
                <Text size={700}>Size 700 — Subtitle</Text>
                <Text size={800}>Size 800 — Title 3</Text>
                <Text size={900}>Size 900 — Title 2</Text>
            </div>

            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>Font weights</Text>
            <div className={row.row}>
                <Text size={400} weight="regular">Regular</Text>
                <Text size={400} weight="medium">Medium</Text>
                <Text size={400} weight="semibold">Semibold</Text>
                <Text size={400} weight="bold">Bold</Text>
            </div>

            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>Links</Text>
            <div className={row.row}>
                <Link href="#">Internal link</Link>
                <Link href="https://fluent2.microsoft.design" target="_blank">External link</Link>
                <Link disabled>Disabled link</Link>
                <Link appearance="subtle" href="#">Subtle link</Link>
            </div>
        </Section>
    )
}
