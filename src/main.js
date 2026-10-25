import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import App from './App.vue'
import router from './router'
// 像素风字体（自托管进 dist，运行时零外网依赖）：
// VT323 = 终端像素字，管价签/计数这类数字；Press Start 2P = 8bit 小字，只给分页器这类纯数字面。
// 中文刻意不用像素字体 —— 中文字体文件 MB 起步，校园网首屏不值
import '@fontsource/vt323/400.css'
import '@fontsource/press-start-2p/400.css'
import './style.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(ElementPlus)

// 全局注册 Element Plus 图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.mount('#app')
