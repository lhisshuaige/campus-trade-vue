<template>
  <header class="navbar">
    <div class="navbar-inner">
      <div class="logo" @click="router.push('/market')">
        <span class="logo-mark">集</span>
        <span>校园二手交易</span>
      </div>

      <!-- 像素按键排：一个功能一枚糖果色实体键。el-menu 只能给"整排统一的激活色"，
           做不到每枚键自己的颜色+按压态，换成 router-link 自绘（键盘可达、右键新开都还在） -->
      <nav class="nav-chips" aria-label="主导航">
        <router-link
          v-for="it in navItems"
          :key="it.path"
          :to="it.path"
          class="nav-chip"
          :class="['tone-' + it.tone, { on: activePath === it.path }]"
        >
          <el-icon><component :is="it.icon" /></el-icon>
          <span>{{ it.label }}</span>
        </router-link>
      </nav>

      <div class="user-area">
        <template v-if="userStore.isLogin">
          <el-badge :value="chatStore.unread" :hidden="!chatStore.unread" class="notice-badge">
            <el-icon class="notice-bell" @click="router.push('/messages')">
              <ChatDotRound />
            </el-icon>
          </el-badge>
          <el-badge :value="unread" :hidden="!unread" class="notice-badge">
            <el-icon class="notice-bell" @click="router.push('/notices')">
              <Bell />
            </el-icon>
          </el-badge>
          <el-dropdown @command="onCommand">
            <span class="user-name">
              {{ userStore.name }}
              <el-tag v-if="userStore.isAdmin" size="small" type="danger">管理员</el-tag>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="notices">站内信</el-dropdown-item>
                <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
                <el-dropdown-item command="logoutAll">退出所有设备</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
        <el-button v-else type="primary" size="small" round @click="router.push('/login')">
          登录 / 注册
        </el-button>
      </div>
    </div>
  </header>
</template>

<script setup>
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Bell, ChatDotRound } from '@element-plus/icons-vue'
import { useUserStore } from '../store/user'
import { useChatStore } from '../store/chat'
import { logout, logoutAll, getUnreadCount, getMsgUnread } from '../api'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const chatStore = useChatStore()

const unread = ref(0)
let timer = null

// 一枚键一个色一个图标：颜色按语义分 —— 逛街=薄荷、动手=粉、自己的东西=黄油/薰衣草/天蓝、管理=墨紫。
// 图标用字符串引用（main.js 已全局注册所有 EP 图标），tone 与 style 段的 .tone-* 一一对应
const NAV_ITEMS = [
  { path: '/market', label: '商品市场', icon: 'Shop', tone: 'mint' },
  { path: '/publish', label: '发布商品', icon: 'EditPen', tone: 'pink', auth: true },
  { path: '/mygoods', label: '我的商品', icon: 'Goods', tone: 'butter', auth: true },
  { path: '/collects', label: '我的收藏', icon: 'Star', tone: 'lav', auth: true },
  { path: '/orders', label: '我的订单', icon: 'Tickets', tone: 'sky', auth: true },
  { path: '/profile', label: '个人中心', icon: 'User', tone: 'mint', auth: true },
  { path: '/admin', label: '管理看板', icon: 'DataBoard', tone: 'grape', admin: true }
]

const navItems = computed(() =>
  NAV_ITEMS.filter((it) => {
    if (it.auth && !userStore.isLogin) return false
    if (it.admin && !userStore.isAdmin) return false
    return true
  })
)

// 卖家主页（/seller/:id）本质是"逛市场"的延续，高亮留在商品市场键上 —— 与原 activeMenu 同一判据
const activePath = computed(() => {
  if (route.path.startsWith('/seller')) return '/market'
  return route.path
})

async function refreshUnread() {
  if (!userStore.isLogin) {
    unread.value = 0
    chatStore.setUnread(0)
    return
  }
  unread.value = Number(await getUnreadCount().catch(() => 0)) || 0
  // 私信未读以 REST 为准校准角标：WS 推送里 store 已 +1，这里覆盖一次收敛两者漂移
  chatStore.setUnread(Number(await getMsgUnread().catch(() => 0)) || 0)
}

watch(() => route.path, refreshUnread)

// 登录态驱动 WS 通道：有 token 就连，登出即断（store 内部处理重连与心跳）
watch(() => userStore.token, (t) => {
  if (t) chatStore.connect()
  else chatStore.disconnect()
})

onMounted(() => {
  refreshUnread()
  if (userStore.isLogin) chatStore.connect()
  timer = setInterval(refreshUnread, 60000)
})

onBeforeUnmount(() => clearInterval(timer))

async function onCommand(cmd) {
  if (cmd === 'profile') {
    router.push('/profile')
  } else if (cmd === 'notices') {
    router.push('/notices')
  } else if (cmd === 'logout' || cmd === 'logoutAll') {
    try {
      await (cmd === 'logoutAll' ? logoutAll() : logout())
    } catch (e) {
      // 忽略退出接口错误
    }
    userStore.logout()
    unread.value = 0
    ElMessage.success(cmd === 'logoutAll' ? '已在所有设备退出登录' : '已退出登录')
    router.push('/market')
  }
}
</script>

<style scoped>
.navbar {
  /* 不透明纸面 + 3px 墨线包边：像素 UI 没有"毛玻璃"，边界就该看得见 */
  background: var(--paper);
  border-bottom: 3px solid var(--ink);
  box-shadow: 0 4px 0 rgba(70, 66, 92, 0.08);
  position: sticky;
  top: 0;
  z-index: 100;
}

.navbar-inner {
  /* 7 枚键 + logo + 右侧区在 1180 里装不下，键排会溢出叠到铃铛上（挤一起的根因）。
     导航容器放宽一档；页面内容仍是 1180，差异肉眼几乎不可见 */
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 20px;
  height: 68px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 17px;
  font-weight: 800;
  color: var(--ink);
  cursor: pointer;
  white-space: nowrap;
}

/* logo 印章：黄油方块 + 墨线描边 + 硬投影 —— 一枚按上去就凹下去的实体章 */
.logo-mark {
  display: grid;
  width: 32px;
  height: 32px;
  place-items: center;
  border: 2px solid var(--ink);
  border-radius: 2px;
  background: var(--butter);
  color: var(--ink);
  font-size: 16px;
  font-weight: 900;
  box-shadow: 2px 3px 0 rgba(70, 66, 92, 0.25);
}

/* ===================== 像素按键排 ===================== */
/* 键的通用体：糖果浅底 + 2px 墨框 + 同色深阶的"键壁"硬影；
   悬停=键壁变短（快要按到了），选中(on)=键被按下去 —— 位移吃掉键壁 + 颜色点亮成饱和版。
   颜色语义：逛=薄荷、动手=粉、自己的东西=黄油/薰衣草/蓝、管理=墨紫 */
.nav-chips {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  /* 兜底：极窄屏装不下时键排在内部横向滚动，而不是溢出叠到右侧区身上。
     滚动条隐藏 —— 导航条里的滚动条既丑又抢空间，键盘/滚轮仍可横滚 */
  overflow-x: auto;
  flex-wrap: nowrap;
  scrollbar-width: none;
}

.nav-chips::-webkit-scrollbar {
  display: none;
}

.nav-chip {
  --chip-bg: var(--paper);
  --chip-deep: rgba(70, 66, 92, 0.3);
  --chip-on: var(--mint);
  --chip-on-text: var(--ink);
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
  padding: 5px 11px;
  border: 2px solid var(--ink);
  border-radius: 2px;
  font-size: 13px;
  font-weight: 700;
  color: var(--ink);
  background: var(--chip-bg);
  box-shadow: 0 3px 0 var(--chip-deep);
  transition: transform 0.06s ease, box-shadow 0.06s ease, background 0.12s ease;
}

.nav-chip .el-icon {
  font-size: 15px;
}

.nav-chip:active {
  transform: translateY(3px);
  box-shadow: 0 0 0 var(--chip-deep);
}

/* 选中=按下去还亮着：饱和底 + 白字 + 键壁缩到 1px（半按状态） */
.nav-chip.on {
  background: var(--chip-on);
  color: #fff;
  transform: translateY(2px);
  box-shadow: 0 1px 0 var(--chip-deep);
  text-shadow: 0 1px 0 rgba(0, 0, 0, 0.15);
}

.tone-mint  { --chip-bg: #d3efe9; --chip-deep: #2f7d72; --chip-on: #58b3a5; }
.tone-pink  { --chip-bg: #ffdee5; --chip-deep: #d45873; --chip-on: #ff8fa3; }
.tone-butter { --chip-bg: #ffefc7; --chip-deep: #c9991f; --chip-on: #e3ac2d; }
.tone-lav   { --chip-bg: #e8e3ff; --chip-deep: #6f5bd0; --chip-on: #a493f2; }
.tone-sky   { --chip-bg: #dceffa; --chip-deep: #3d7ea6; --chip-on: #7fc0e3; }
.tone-grape { --chip-bg: #e9e4f2; --chip-deep: #4a4368; --chip-on: #6f68a0; }

.user-area {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
  /* 和导航键排拉开身位：之前只靠父级 gap，角标一外扩就"骑"到隔壁键上 */
  margin-left: 14px;
}

.notice-badge {
  /* inline-flex 消掉 el-badge 的行盒基线偏移，两枚键才能和用户名严格同高 */
  display: inline-flex;
  line-height: 1;
}

.notice-bell {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  font-size: 19px;
  color: var(--ink);
  background: var(--paper);
  border: 2px solid var(--ink);
  border-radius: 2px;
  box-shadow: 0 3px 0 rgba(70, 66, 92, 0.25);
  cursor: pointer;
  transition: transform 0.06s ease, box-shadow 0.06s ease, background 0.12s ease;
}

.notice-bell:hover {
  background: var(--butter);
}

.notice-bell:active {
  transform: translateY(3px);
  box-shadow: 0 0 0 rgba(70, 66, 92, 0.25);
}

/* 未读角标：骑在键的右上角（一半探出角外，经典通知挂角）。
   右侧键间隙 12px，探出的半角撞不到"你好"键 */
.user-area :deep(.el-badge__content) {
  top: 0;
  right: 0;
  transform: translate(50%, -50%);
  font-family: var(--font-pix);
  font-size: 10px;
  height: auto;
  line-height: 1.4;
  padding: 1px 4px;
  border: 2px solid var(--ink);
  border-radius: 2px;
  background: var(--pink);
  color: #fff;
  box-shadow: 0 2px 0 var(--pink-deep);
}

/* 「你好」用户名：纸色键，点开下拉的实体感；与铃铛键严格同高 */
.user-name {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 38px;
  cursor: pointer;
  padding: 0 12px;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--ink);
  background: var(--paper);
  border: 2px solid var(--ink);
  border-radius: 2px;
  box-shadow: 0 3px 0 rgba(70, 66, 92, 0.25);
  outline: none;
  transition: transform 0.06s ease, box-shadow 0.06s ease;
}

.user-name:active {
  transform: translateY(3px);
  box-shadow: 0 0 0 rgba(70, 66, 92, 0.25);
}

/* 管理员牌：粉色实体徽章 */
.user-name :deep(.el-tag) {
  border: 2px solid var(--ink);
  border-radius: 2px;
  background: var(--pink);
  color: #fff;
  font-weight: 700;
  box-shadow: 0 2px 0 var(--pink-deep);
}

@media (max-width: 900px) {
  .navbar-inner {
    gap: 12px;
    padding: 0 14px;
  }

  .nav-chips {
    overflow-x: auto;
    padding-bottom: 2px;
  }
}

@media (max-width: 620px) {
  .navbar-inner {
    height: auto;
    min-height: 62px;
    flex-wrap: wrap;
    padding-top: 10px;
    padding-bottom: 6px;
  }

  .nav-chips {
    order: 3;
    flex-basis: 100%;
  }

  .user-area {
    margin-left: auto;
  }
}
</style>
