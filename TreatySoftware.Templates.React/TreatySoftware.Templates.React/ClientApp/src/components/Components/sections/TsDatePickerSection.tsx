import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, tokens } from '@fluentui/react-components'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'
import { TsDatePicker } from '../../Common/TsDatePicker'

export function TsDatePickerSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()
    const [date1, setDate1] = useState<Date | null>(null)
    const [date2, setDate2] = useState<Date | null>(null)

    return (
        <Section title={t('components.sections.tsDatePicker')} code={SNIPPETS.tsDatePicker} sectionRef={sectionRef}>
            <div className={row.column}>
                <TsDatePicker
                    label="Basic date picker"
                    value={date1}
                    onChange={setDate1}
                />

                <TsDatePicker
                    label="With range restriction (2024–2026)"
                    value={date2}
                    onChange={setDate2}
                    minDate={new Date(2024, 0, 1)}
                    maxDate={new Date(2026, 11, 31)}
                />

                <TsDatePicker
                    label="Required field"
                    required
                    placeholder="Select a required date..."
                />

                <TsDatePicker
                    label="Disabled"
                    disabled
                />
            </div>
            {date1 && (
                <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>
                    Selected: {date1.toLocaleDateString()}
                </Text>
            )}
        </Section>
    )
}
