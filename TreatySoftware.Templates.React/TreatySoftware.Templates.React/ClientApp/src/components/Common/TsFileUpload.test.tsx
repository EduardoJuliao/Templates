import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FluentProvider, webLightTheme } from '@fluentui/react-components'
import { TsFileUpload } from './TsFileUpload'

const renderWithFluent = (ui: React.ReactElement) =>
    render(<FluentProvider theme={webLightTheme}>{ui}</FluentProvider>)

const makeFile = (name: string, sizeMB: number, type = 'text/plain') => {
    const sizeBytes = sizeMB * 1024 * 1024
    return new File([new ArrayBuffer(sizeBytes)], name, { type })
}

describe('TsFileUpload', () => {
    it('renders drag text and browse button', () => {
        renderWithFluent(<TsFileUpload onFilesSelected={vi.fn()} />)
        expect(screen.getByText('Drag & drop files here, or click to browse')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /browse/i })).toBeInTheDocument()
    })

    it('renders custom dragText and browseText', () => {
        renderWithFluent(
            <TsFileUpload
                onFilesSelected={vi.fn()}
                dragText="Drop your files here"
                browseText="Select files"
            />
        )
        expect(screen.getByText('Drop your files here')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /select files/i })).toBeInTheDocument()
    })

    it('calls onFilesSelected when a file is uploaded', async () => {
        const user = userEvent.setup()
        const onFilesSelected = vi.fn()
        const { container } = renderWithFluent(
            <TsFileUpload onFilesSelected={onFilesSelected} />
        )
        const input = container.querySelector('input[type="file"]') as HTMLInputElement
        const file = makeFile('report.pdf', 0.1, 'application/pdf')
        await user.upload(input, file)
        expect(onFilesSelected).toHaveBeenCalledTimes(1)
        expect(onFilesSelected).toHaveBeenCalledWith([file])
    })

    it('displays the uploaded file name', async () => {
        const user = userEvent.setup()
        const { container } = renderWithFluent(
            <TsFileUpload onFilesSelected={vi.fn()} />
        )
        const input = container.querySelector('input[type="file"]') as HTMLInputElement
        const file = makeFile('my-document.txt', 0.01)
        await user.upload(input, file)
        expect(screen.getByText('my-document.txt')).toBeInTheDocument()
    })

    it('shows an error when file exceeds maxSizeMB', async () => {
        const user = userEvent.setup()
        const { container } = renderWithFluent(
            <TsFileUpload onFilesSelected={vi.fn()} maxSizeMB={1} />
        )
        const input = container.querySelector('input[type="file"]') as HTMLInputElement
        const largeFile = makeFile('huge.zip', 2)
        await user.upload(input, largeFile)
        expect(screen.getByText(/exceeds the 1MB limit/i)).toBeInTheDocument()
    })

    it('does not call onFilesSelected for oversized files', async () => {
        const user = userEvent.setup()
        const onFilesSelected = vi.fn()
        const { container } = renderWithFluent(
            <TsFileUpload onFilesSelected={onFilesSelected} maxSizeMB={1} />
        )
        const input = container.querySelector('input[type="file"]') as HTMLInputElement
        const largeFile = makeFile('huge.zip', 2)
        await user.upload(input, largeFile)
        expect(onFilesSelected).not.toHaveBeenCalled()
    })

    it('removes a file when its dismiss button is clicked and calls onFilesSelected with updated list', async () => {
        const user = userEvent.setup()
        const onFilesSelected = vi.fn()
        const { container } = renderWithFluent(
            <TsFileUpload onFilesSelected={onFilesSelected} />
        )
        const input = container.querySelector('input[type="file"]') as HTMLInputElement
        const file = makeFile('remove-me.txt', 0.01)
        await user.upload(input, file)

        expect(screen.getByText('remove-me.txt')).toBeInTheDocument()

        await user.click(screen.getByLabelText('Remove remove-me.txt'))

        expect(screen.queryByText('remove-me.txt')).not.toBeInTheDocument()
        expect(onFilesSelected).toHaveBeenLastCalledWith([])
    })

    it('accepts multiple files when multiple=true', async () => {
        const user = userEvent.setup()
        const onFilesSelected = vi.fn()
        const { container } = renderWithFluent(
            <TsFileUpload onFilesSelected={onFilesSelected} multiple={true} />
        )
        const input = container.querySelector('input[type="file"]') as HTMLInputElement
        const file1 = makeFile('alpha.txt', 0.01)
        const file2 = makeFile('beta.txt', 0.01)
        await user.upload(input, [file1, file2])
        expect(onFilesSelected).toHaveBeenCalledTimes(1)
        const received: File[] = onFilesSelected.mock.calls[0][0]
        expect(received).toHaveLength(2)
        expect(received[0].name).toBe('alpha.txt')
        expect(received[1].name).toBe('beta.txt')
    })
})
