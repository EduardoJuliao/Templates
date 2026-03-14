import { useTranslation } from 'react-i18next'
import { Dropdown, Option, makeStyles } from '@fluentui/react-components'

const useStyles = makeStyles({
    container: {
        minWidth: '120px',
    },
})

const languages = [
    { code: 'en', name: 'English' },
    { code: 'pt', name: 'Português' },
    { code: 'es', name: 'Español' },
    { code: 'ar', name: 'العربية' },
]

export function LanguageSelector() {
    const { i18n } = useTranslation()
    const styles = useStyles()

    const handleChange = (_: any, data: any) => {
        if (data.optionValue) {
            i18n.changeLanguage(data.optionValue)
        }
    }

    const current = languages.find(l => l.code === i18n.language) || languages[0]

    return (
        <Dropdown
            className={styles.container}
            value={current.name}
            selectedOptions={[i18n.language]}
            onOptionSelect={handleChange}
            aria-label="Select language"
        >
            {languages.map(lang => (
                <Option key={lang.code} value={lang.code}>
                    {lang.name}
                </Option>
            ))}
        </Dropdown>
    )
}
