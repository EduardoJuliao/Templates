import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
    Field, Input, Textarea, Select, Dropdown, Option,
    Slider, Checkbox, Switch, RadioGroup, Radio
} from '@fluentui/react-components'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'

export function InputsSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()
    const [checkboxChecked, setCheckboxChecked] = useState(false)
    const [switchChecked, setSwitchChecked] = useState(true)
    const [sliderValue, setSliderValue] = useState(40)
    const [radioValue, setRadioValue] = useState('option1')

    return (
        <Section title={t('components.sections.formInputs')} code={SNIPPETS.formInputs} sectionRef={sectionRef}>
            <div className={row.column}>
                <Field label="Text Input">
                    <Input placeholder="Enter text…" />
                </Field>
                <Field label="Multiline Textarea">
                    <Textarea placeholder="Enter a longer description…" rows={3} />
                </Field>
                <Field label="Native Select">
                    <Select>
                        <option value="">Choose an option</option>
                        <option value="1">Option A</option>
                        <option value="2">Option B</option>
                        <option value="3">Option C</option>
                    </Select>
                </Field>
                <Field label="Searchable Dropdown">
                    <Dropdown placeholder="Select or type to search…">
                        <Option>Apple</Option>
                        <Option>Banana</Option>
                        <Option>Cherry</Option>
                        <Option>Date</Option>
                        <Option>Elderberry</Option>
                    </Dropdown>
                </Field>
                <Field label={`Slider: ${sliderValue}`}>
                    <Slider
                        min={0}
                        max={100}
                        value={sliderValue}
                        onChange={(_, data) => setSliderValue(data.value)}
                    />
                </Field>
            </div>
            <div className={row.row}>
                <Checkbox
                    label="Checkbox"
                    checked={checkboxChecked}
                    onChange={(_, data) => setCheckboxChecked(Boolean(data.checked))}
                />
                <Switch
                    label="Switch"
                    checked={switchChecked}
                    onChange={(_, data) => setSwitchChecked(data.checked)}
                />
            </div>
            <RadioGroup
                value={radioValue}
                onChange={(_, data) => setRadioValue(data.value)}
                layout="horizontal"
            >
                <Radio value="option1" label="Option 1" />
                <Radio value="option2" label="Option 2" />
                <Radio value="option3" label="Option 3" />
            </RadioGroup>
        </Section>
    )
}
