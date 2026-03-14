import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act, renderHook } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FluentProvider, webLightTheme } from '@fluentui/react-components'
import { TsSearchInput, useDebouncedValue } from './TsSearchInput'

const renderWithFluent = (ui: React.ReactElement) =>
    render(<FluentProvider theme={webLightTheme}>{ui}</FluentProvider>)

describe('TsSearchInput', () => {
    it("renders with default placeholder 'Search...'", () => {
        renderWithFluent(<TsSearchInput value="" onChange={vi.fn()} />)
        expect(screen.getByPlaceholderText('Search...')).toBeInTheDocument()
    })

    it('renders with custom placeholder', () => {
        renderWithFluent(<TsSearchInput value="" onChange={vi.fn()} placeholder="Find items..." />)
        expect(screen.getByPlaceholderText('Find items...')).toBeInTheDocument()
    })

    it('shows clear button (aria-label="Clear search") when value is non-empty', () => {
        renderWithFluent(<TsSearchInput value="hello" onChange={vi.fn()} />)
        expect(screen.getByLabelText('Clear search')).toBeInTheDocument()
    })

    it('does not show clear button when value is empty', () => {
        renderWithFluent(<TsSearchInput value="" onChange={vi.fn()} />)
        expect(screen.queryByLabelText('Clear search')).not.toBeInTheDocument()
    })

    it('calls onChange with empty string immediately when clear button is clicked', async () => {
        const user = userEvent.setup()
        const onChange = vi.fn()
        renderWithFluent(<TsSearchInput value="hello" onChange={onChange} debounceMs={0} />)
        await user.click(screen.getByLabelText('Clear search'))
        expect(onChange).toHaveBeenCalledWith('')
    })

    it('shows a spinner when loading=true', () => {
        renderWithFluent(<TsSearchInput value="" onChange={vi.fn()} loading={true} />)
        expect(screen.getByRole('progressbar')).toBeInTheDocument()
    })

    it('input is disabled when disabled=true', () => {
        renderWithFluent(<TsSearchInput value="" onChange={vi.fn()} disabled={true} />)
        expect(screen.getByRole('textbox')).toBeDisabled()
    })

    it('syncs when external value prop changes', () => {
        const { rerender } = renderWithFluent(
            <TsSearchInput value="initial" onChange={vi.fn()} />
        )
        expect(screen.getByRole('textbox')).toHaveValue('initial')

        rerender(
            <FluentProvider theme={webLightTheme}>
                <TsSearchInput value="updated" onChange={vi.fn()} />
            </FluentProvider>
        )
        expect(screen.getByRole('textbox')).toHaveValue('updated')
    })
})

describe('useDebouncedValue', () => {
    beforeEach(() => vi.useFakeTimers())
    afterEach(() => vi.useRealTimers())

    it('returns the initial value immediately', () => {
        const { result } = renderHook(() => useDebouncedValue('hello', 300))
        expect(result.current).toBe('hello')
    })

    it('returns the old value before the delay has passed', () => {
        const { result, rerender } = renderHook(
            ({ value, delay }: { value: string; delay: number }) =>
                useDebouncedValue(value, delay),
            { initialProps: { value: 'initial', delay: 300 } }
        )
        expect(result.current).toBe('initial')

        rerender({ value: 'updated', delay: 300 })

        act(() => { vi.advanceTimersByTime(100) })
        expect(result.current).toBe('initial')
    })

    it('returns the new value after the delay has passed', () => {
        const { result, rerender } = renderHook(
            ({ value, delay }: { value: string; delay: number }) =>
                useDebouncedValue(value, delay),
            { initialProps: { value: 'initial', delay: 300 } }
        )
        rerender({ value: 'updated', delay: 300 })

        act(() => { vi.advanceTimersByTime(300) })
        expect(result.current).toBe('updated')
    })
})
