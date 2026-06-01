import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import '@mdi/font/css/materialdesignicons.css'

const forestGreen = {
  dark: false,
  colors: {
    background: '#F1F8E9',
    surface: '#FFFFFF',
    primary: '#2E7D32',
    secondary: '#81C784',
    accent: '#43A047',
    error: '#C62828',
    info: '#0288D1',
    success: '#2E7D32',
    warning: '#F9A825',
    'on-primary': '#FFFFFF',
    'on-secondary': '#1B5E20',
    'on-background': '#1B5E20',
    'on-surface': '#1B5E20',
  },
}

const forestGreenDark = {
  dark: true,
  colors: {
    background: '#1B5E20',
    surface: '#2E7D32',
    primary: '#66BB6A',
    secondary: '#A5D6A7',
    accent: '#81C784',
    error: '#EF5350',
    info: '#29B6F6',
    success: '#66BB6A',
    warning: '#FFCA28',
    'on-primary': '#1B5E20',
    'on-secondary': '#1B5E20',
    'on-background': '#E8F5E9',
    'on-surface': '#E8F5E9',
  },
}

export default createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'forestGreen',
    themes: {
      forestGreen,
      forestGreenDark,
    },
  },
  defaults: {
    VBtn: {
      variant: 'elevated',
      rounded: 'lg',
    },
    VTextField: {
      variant: 'outlined',
      density: 'comfortable',
      rounded: 'lg',
    },
    VCard: {
      rounded: 'xl',
      elevation: 4,
    },
  },
})
