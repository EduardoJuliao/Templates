import { Field } from '@fluentui/react-components'
import { DatePicker } from '@fluentui/react-datepicker-compat'

export interface TsDatePickerProps {
    value?: Date | null
    onChange?: (date: Date | null) => void
    label?: string
    required?: boolean
    disabled?: boolean
    placeholder?: string
    minDate?: Date
    maxDate?: Date
}

export function TsDatePicker({
    value,
    onChange,
    label,
    required = false,
    disabled = false,
    placeholder = 'Select a date...',
    minDate,
    maxDate,
}: TsDatePickerProps) {
    const picker = (
        <DatePicker
            value={value ?? null}
            onSelectDate={(date) => onChange?.(date ?? null)}
            disabled={disabled}
            placeholder={placeholder}
            minDate={minDate}
            maxDate={maxDate}
        />
    )

    if (label) {
        return (
            <Field label={label} required={required}>
                {picker}
            </Field>
        )
    }

    return picker
}
