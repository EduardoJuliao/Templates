import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FluentProvider, webLightTheme, Button } from '@fluentui/react-components'
import { TsConfirmDialog } from './TsConfirmDialog'

const renderWithFluent = (ui: React.ReactElement) =>
    render(<FluentProvider theme={webLightTheme}>{ui}</FluentProvider>)

describe('TsConfirmDialog', () => {
    it('renders the trigger element', () => {
        renderWithFluent(
            <TsConfirmDialog
                message="Are you sure?"
                onConfirm={vi.fn()}
                trigger={<Button>Delete</Button>}
            />
        )
        expect(screen.getByRole('button', { name: /delete/i })).toBeInTheDocument()
    })

    it('shows dialog title and message after trigger is clicked', async () => {
        const user = userEvent.setup()
        renderWithFluent(
            <TsConfirmDialog
                message="Are you sure you want to proceed?"
                onConfirm={vi.fn()}
                trigger={<Button>Open Dialog</Button>}
            />
        )
        expect(screen.queryByText('Are you sure you want to proceed?')).not.toBeInTheDocument()
        await user.click(screen.getByRole('button', { name: /open dialog/i }))
        expect(screen.getByText('Confirm')).toBeInTheDocument()
        expect(screen.getByText('Are you sure you want to proceed?')).toBeInTheDocument()
    })

    it('calls onConfirm when confirm button is clicked', async () => {
        const user = userEvent.setup()
        const onConfirm = vi.fn()
        renderWithFluent(
            <TsConfirmDialog
                message="Confirm action?"
                onConfirm={onConfirm}
                trigger={<Button>Open</Button>}
            />
        )
        await user.click(screen.getByRole('button', { name: /open/i }))
        await user.click(screen.getByRole('button', { name: /confirm/i }))
        expect(onConfirm).toHaveBeenCalledTimes(1)
    })

    it('calls onCancel when cancel button is clicked', async () => {
        const user = userEvent.setup()
        const onCancel = vi.fn()
        renderWithFluent(
            <TsConfirmDialog
                message="Cancel action?"
                onConfirm={vi.fn()}
                onCancel={onCancel}
                trigger={<Button>Open</Button>}
            />
        )
        await user.click(screen.getByRole('button', { name: /open/i }))
        await user.click(screen.getByRole('button', { name: /cancel/i }))
        expect(onCancel).toHaveBeenCalledTimes(1)
    })

    it('uses custom title and labels', async () => {
        const user = userEvent.setup()
        renderWithFluent(
            <TsConfirmDialog
                title="Delete Record"
                message="This will be permanent."
                confirmLabel="Yes, delete"
                cancelLabel="Keep it"
                onConfirm={vi.fn()}
                trigger={<Button>Open</Button>}
            />
        )
        await user.click(screen.getByRole('button', { name: /open/i }))
        expect(screen.getByText('Delete Record')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /yes, delete/i })).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /keep it/i })).toBeInTheDocument()
    })

    it('renders ReactNode message content', async () => {
        const user = userEvent.setup()
        renderWithFluent(
            <TsConfirmDialog
                message={<span data-testid="rich-message">Rich <strong>HTML</strong> message</span>}
                onConfirm={vi.fn()}
                trigger={<Button>Open</Button>}
            />
        )
        await user.click(screen.getByRole('button', { name: /open/i }))
        expect(screen.getByTestId('rich-message')).toBeInTheDocument()
        expect(screen.getByText('HTML')).toBeInTheDocument()
    })
})
