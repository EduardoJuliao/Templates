import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, tokens } from '@fluentui/react-components'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'
import { TsSearchInput } from '../../Common/TsSearchInput'

const SAMPLE_ITEMS = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry', 'Fig', 'Grape', 'Honeydew', 'Kiwi', 'Lemon']

export function TsSearchInputSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()
    const [query, setQuery] = useState('')
    const [loading, setLoading] = useState(false)

    const filtered = SAMPLE_ITEMS.filter(item => item.toLowerCase().includes(query.toLowerCase()))

    const handleChange = (value: string) => {
        setQuery(value)
        setLoading(true)
        setTimeout(() => setLoading(false), 500)
    }

    return (
        <Section title={t('components.sections.tsSearchInput')} code={SNIPPETS.tsSearchInput} sectionRef={sectionRef}>
            <div className={row.column}>
                <TsSearchInput
                    value={query}
                    onChange={handleChange}
                    placeholder="Search fruits..."
                    debounceMs={300}
                    loading={loading}
                />
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', minHeight: '32px' }}>
                    {filtered.length > 0
                        ? filtered.map(item => (
                            <Text key={item} size={300} style={{
                                padding: '4px 8px',
                                borderRadius: tokens.borderRadiusMedium,
                                backgroundColor: tokens.colorNeutralBackground2,
                            }}>
                                {item}
                            </Text>
                        ))
                        : <Text size={300} style={{ color: tokens.colorNeutralForeground3 }}>No results</Text>
                    }
                </div>
            </div>
        </Section>
    )
}
