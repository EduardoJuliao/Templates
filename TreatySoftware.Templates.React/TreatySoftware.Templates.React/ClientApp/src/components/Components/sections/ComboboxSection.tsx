import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Combobox, Option, OptionGroup, Field, Text, tokens } from '@fluentui/react-components'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'

export function ComboboxSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()
    const [selectedValue, setSelectedValue] = useState('')

    return (
        <Section title={t('components.sections.combobox')} code={SNIPPETS.combobox} sectionRef={sectionRef}>
            <div className={row.column}>
                <Field label="Simple Combobox">
                    <Combobox placeholder="Select a fruit" onOptionSelect={(_, d) => setSelectedValue(d.optionValue ?? '')}>
                        <Option value="apple">Apple</Option>
                        <Option value="banana">Banana</Option>
                        <Option value="cherry">Cherry</Option>
                        <Option value="date">Date</Option>
                        <Option value="elderberry">Elderberry</Option>
                    </Combobox>
                </Field>

                <Field label="With Option Groups">
                    <Combobox placeholder="Select a fruit or vegetable">
                        <OptionGroup label="Fruits">
                            <Option value="apple">Apple</Option>
                            <Option value="banana">Banana</Option>
                            <Option value="mango">Mango</Option>
                        </OptionGroup>
                        <OptionGroup label="Vegetables">
                            <Option value="carrot">Carrot</Option>
                            <Option value="spinach">Spinach</Option>
                            <Option value="broccoli">Broccoli</Option>
                        </OptionGroup>
                    </Combobox>
                </Field>

                <Field label="Multi-select">
                    <Combobox placeholder="Select multiple" multiselect>
                        <Option value="react">React</Option>
                        <Option value="ts">TypeScript</Option>
                        <Option value="fluent">Fluent UI</Option>
                        <Option value="vite">Vite</Option>
                    </Combobox>
                </Field>
            </div>
            {selectedValue && (
                <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>Selected: {selectedValue}</Text>
            )}
        </Section>
    )
}
