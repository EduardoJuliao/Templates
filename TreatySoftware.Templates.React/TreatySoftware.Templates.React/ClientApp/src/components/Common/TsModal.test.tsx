import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FluentProvider, webLightTheme, Button } from '@fluentui/react-components'
import { TsModal } from './TsModal'

const renderWithFluent = (ui: React.ReactElement) =>
    render(<FluentProvider theme={webLightTheme}>{ui}</FluentProvider>)

describe('TsModal', () => {
    it('renders title and children when open={true} (controlled)', () => {
        renderWithFluent(
            <TsModal title="Test Title" open={true}>
                <p>Modal body content</p>
            </TsModal>
        )
        expect(screen.getByText('Test Title')).toBeInTheDocument()
        expect(screen.getByText('Modal body content')).toBeInTheDocument()
    })

    it('does not render content when open={false}', () => {
        renderWithFluent(
            <TsModal title="Hidden Title" open={false}>
                <p>Should not appear</p>
            </TsModal>
        )
        expect(screen.queryByText('Hidden Title')).not.toBeInTheDocument()
        expect(screen.queryByText('Should not appear')).not.toBeInTheDocument()
    })

    it('opens when trigger is clicked (uncontrolled/trigger mode)', async () => {
        const user = userEvent.setup()
        renderWithFluent(
            <TsModal title="Trigger Modal" trigger={<Button>Open</Button>}>
                <p>Trigger body</p>
            </TsModal>
        )
        expect(screen.queryByText('Trigger Modal')).not.toBeInTheDocument()
        await user.click(screen.getByRole('button', { name: /open/i }))
        expect(screen.getByText('Trigger Modal')).toBeInTheDocument()
        expect(screen.getByText('Trigger body')).toBeInTheDocument()
    })

    it('calls onConfirm and closes when confirm button is clicked (controlled open)', async () => {
        const user = userEvent.setup()
        const onConfirm = vi.fn()
        const onOpenChange = vi.fn()
        renderWithFluent(
            <TsModal title="Confirm Test" open={true} onConfirm={onConfirm} onOpenChange={onOpenChange}>
                <p>Content</p>
            </TsModal>
        )
        await user.click(screen.getByRole('button', { name: /confirm/i }))
        expect(onConfirm).toHaveBeenCalledTimes(1)
        expect(onOpenChange).toHaveBeenCalledWith(false)
    })

    it('calls onCancel when cancel button is clicked (controlled open)', async () => {
        const user = userEvent.setup()
        const onCancel = vi.fn()
        const onOpenChange = vi.fn()
        renderWithFluent(
            <TsModal title="Cancel Test" open={true} onCancel={onCancel} onOpenChange={onOpenChange}>
                <p>Content</p>
            </TsModal>
        )
        await user.click(screen.getByRole('button', { name: /cancel/i }))
        expect(onCancel).toHaveBeenCalledTimes(1)
        expect(onOpenChange).toHaveBeenCalledWith(false)
    })

    it('renders custom confirmLabel and cancelLabel', () => {
        renderWithFluent(
            <TsModal title="Labels Test" open={true} confirmLabel="Yes, do it" cancelLabel="No, go back">
                <p>Content</p>
            </TsModal>
        )
        expect(screen.getByRole('button', { name: /yes, do it/i })).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /no, go back/i })).toBeInTheDocument()
    })

    it('calls onOpenChange with false when confirm is clicked', async () => {
        const user = userEvent.setup()
        const onOpenChange = vi.fn()
        renderWithFluent(
            <TsModal title="OpenChange Test" open={true} onOpenChange={onOpenChange}>
                <p>Content</p>
            </TsModal>
        )
        await user.click(screen.getByRole('button', { name: /confirm/i }))
        expect(onOpenChange).toHaveBeenCalledWith(false)
    })
})
