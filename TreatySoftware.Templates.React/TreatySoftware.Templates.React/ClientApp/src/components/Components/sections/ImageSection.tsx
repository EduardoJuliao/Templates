import React from 'react'
import { useTranslation } from 'react-i18next'
import { Image, Text, tokens } from '@fluentui/react-components'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'

// Use a placeholder image URL that always works
const PLACEHOLDER = 'https://via.placeholder.com'

export function ImageSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()

    return (
        <Section title={t('components.sections.image')} code={SNIPPETS.image} sectionRef={sectionRef}>
            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>Fit variants (200x120)</Text>
            <div className={row.row}>
                {(['cover', 'contain', 'none', 'default'] as const).map(fit => (
                    <div key={fit} style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center' }}>
                        <Image
                            src={`${PLACEHOLDER}/200x120/0078d4/ffffff?text=${fit}`}
                            alt={`${fit} fit`}
                            fit={fit === 'default' ? undefined : fit}
                            width={160}
                            height={100}
                            style={{ border: `1px solid ${tokens.colorNeutralStroke2}` }}
                        />
                        <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>{fit}</Text>
                    </div>
                ))}
            </div>

            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>Shape variants (80x80)</Text>
            <div className={row.row}>
                {(['square', 'rounded', 'circular'] as const).map(shape => (
                    <div key={shape} style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center' }}>
                        <Image
                            src={`${PLACEHOLDER}/80x80/0078d4/ffffff?text=${shape.slice(0, 3)}`}
                            alt={shape}
                            shape={shape}
                            width={80}
                            height={80}
                        />
                        <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>{shape}</Text>
                    </div>
                ))}
            </div>

            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>Shadow & block</Text>
            <div className={row.row}>
                <Image
                    src={`${PLACEHOLDER}/120x80/0078d4/ffffff?text=shadow`}
                    alt="shadow"
                    shadow
                    width={120}
                    height={80}
                />
                <Image
                    src={`${PLACEHOLDER}/120x80/0078d4/ffffff?text=block`}
                    alt="block"
                    block
                    style={{ maxWidth: '200px' }}
                />
            </div>
        </Section>
    )
}
