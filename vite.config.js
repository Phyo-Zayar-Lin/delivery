import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite' // <-- ဤစာကြောင်းထည့်ပါ

export default defineConfig({
  plugins: [
    react(),
    tailwindcss() // <-- ဤနေရာတွင် Activate လုပ်ပေးပါ
  ],
  css: {
    modules: {
      localsConvention: 'camelCaseOnly',
    }
  }
})

/*import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  css: {
    // CSS Modules အတွက် Class Name များကို Production မှာ ပိုမိုကျစ်လျစ်အောင် လုပ်ပေးမည့် Configuration (Optional)
    modules: {
      localsConvention: 'camelCaseOnly',
    }
  }
})*/