import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { FluentProvider, webLightTheme } from '@fluentui/react-components'
import { TsDatePicker } from './TsDatePicker'

const renderWithFluent = (ui: React.ReactElement) =>
    render(<FluentProvider theme={webLightTheme}>{ui}</FluentProvider>)

describe('TsDatePicker', () => {
    it('renders without crashing when no props provided', () => {
        expect(() => renderWithFluent(<TsDatePicker />)).not.toThrow()
    })

    it('renders the placeholder text', () => {
        renderWithFluent(<TsDatePicker />)
        expect(screen.getByPlaceholderText('Select a date...')).toBeInTheDocument()
    })

    it('renders label text inside a Field when label is provided', () => {
        renderWithFluent(<TsDatePicker label="Start Date" />)
        expect(screen.getByText('Start Date')).toBeInTheDocument()
    })

    it('shows required indicator when required=true and label is provided', () => {
        renderWithFluent(<TsDatePicker label="Due Date" required={true} />)
        // Fluent UI Field renders required as aria-required on the input or with a '*' marker
        const input = screen.getByPlaceholderText('Select a date...')
        expect(input).toHaveAttribute('aria-required', 'true')
    })

    it('renders without Field wrapper when label is omitted', () => {
        renderWithFluent(<TsDatePicker placeholder="Pick a date" />)
        expect(screen.queryByText('Start Date')).not.toBeInTheDocument()
        // The input should still render
        expect(screen.getByPlaceholderText('Pick a date')).toBeInTheDocument()
    })

    it('is disabled when disabled=true', () => {
        renderWithFluent(<TsDatePicker disabled={true} />)
        const input = screen.getByPlaceholderText('Select a date...')
        expect(input).toBeDisabled()
    })
})
