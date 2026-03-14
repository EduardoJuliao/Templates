import React from 'react'
import { useTranslation } from 'react-i18next'
import { Field } from '@fluentui/react-components'
import { TimePicker } from '@fluentui/react-timepicker-compat'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'

export function TimePickerSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()

    return (
        <Section title={t('components.sections.timePicker')} code={SNIPPETS.timePicker} sectionRef={sectionRef}>
            <div className={row.column}>
                <Field label="Select a time">
                    <TimePicker placeholder="Select a time..." />
                </Field>

                <Field label="30 minute intervals">
                    <TimePicker placeholder="Select a time..." increment={30} />
                </Field>

                <Field label="Disabled">
                    <TimePicker placeholder="Disabled time picker" disabled />
                </Field>
            </div>
        </Section>
    )
}
