import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Field, Text, tokens } from '@fluentui/react-components'
import { DatePicker } from '@fluentui/react-datepicker-compat'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'

export function DatePickerSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()
    const [selectedDate, setSelectedDate] = useState<Date | null | undefined>(null)

    return (
        <Section title={t('components.sections.datePicker')} code={SNIPPETS.datePicker} sectionRef={sectionRef}>
            <div className={row.column}>
                <Field label="Select a date">
                    <DatePicker
                        placeholder="Select a date..."
                        onSelectDate={(date) => setSelectedDate(date)}
                    />
                </Field>

                <Field label="With min/max range">
                    <DatePicker
                        placeholder="Select date within range..."
                        minDate={new Date(2024, 0, 1)}
                        maxDate={new Date(2026, 11, 31)}
                    />
                </Field>

                <Field label="Disabled">
                    <DatePicker placeholder="Disabled date picker" disabled />
                </Field>
            </div>
            {selectedDate && (
                <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>
                    Selected: {selectedDate.toLocaleDateString()}
                </Text>
            )}
        </Section>
    )
}
