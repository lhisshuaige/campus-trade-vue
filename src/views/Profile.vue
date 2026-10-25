<template>
  <div class="profile" v-loading="loading">
    <!-- 档案横幅：头像 / 昵称 / 角色 / 加入时间 -->
    <section class="profile-banner" :style="bannerVars">
      <el-avatar :size="72" :src="user.avatar || ''" class="banner-avatar">
        {{ displayName(user).charAt(0) }}
      </el-avatar>
      <div class="banner-info">
        <h2 class="banner-name">
          {{ displayName(user) }}
          <el-tag v-if="userStore.isAdmin" size="small" type="danger" effect="dark">管理员</el-tag>
        </h2>
        <p class="banner-meta">@{{ user.username }} · {{ joinDate }} 加入</p>
      </div>
      <el-button type="primary" round @click="openEdit">编辑资料</el-button>

      <!-- 横幅小伙伴：纯装饰像素小角色（aria-hidden），SVG 逐格画的原创造型 ——
           "奶凶小恐龙 + 草帽海贼小子"，致敬的是气质不是具体 IP。
           窄屏隐藏：横幅会换行，小人没地方站 -->
      <svg class="banner-critter crit-dino" viewBox="0 0 14 14" aria-hidden="true" shape-rendering="crispEdges">
        <rect x="6" y="0" width="2" height="1" fill="#f0a35e" />
        <rect x="5" y="1" width="4" height="1" fill="#d8e07c" />
        <rect x="4" y="2" width="6" height="1" fill="#d8e07c" />
        <rect x="3" y="3" width="8" height="1" fill="#d8e07c" />
        <rect x="3" y="4" width="8" height="1" fill="#d8e07c" />
        <rect x="4" y="4" width="1" height="1" fill="#46425c" />
        <rect x="8" y="4" width="1" height="1" fill="#46425c" />
        <rect x="2" y="5" width="10" height="1" fill="#d8e07c" />
        <rect x="3" y="5" width="1" height="1" fill="#f7b6c2" />
        <rect x="9" y="5" width="1" height="1" fill="#f7b6c2" />
        <rect x="2" y="6" width="10" height="1" fill="#d8e07c" />
        <rect x="6" y="6" width="1" height="1" fill="#b05f43" />
        <rect x="2" y="7" width="10" height="3" fill="#d8e07c" />
        <rect x="4" y="7" width="5" height="3" fill="#fbf3cf" />
        <rect x="1" y="8" width="1" height="2" fill="#b9c65e" />
        <rect x="11" y="7" width="1" height="1" fill="#b9c65e" />
        <rect x="3" y="10" width="7" height="1" fill="#d8e07c" />
        <rect x="3" y="11" width="3" height="1" fill="#46425c" />
        <rect x="7" y="11" width="3" height="1" fill="#46425c" />
      </svg>
      <svg class="banner-critter crit-hat" viewBox="0 0 12 12" aria-hidden="true" shape-rendering="crispEdges">
        <rect x="3" y="0" width="6" height="1" fill="#f7c948" />
        <rect x="3" y="1" width="6" height="1" fill="#ef6a80" />
        <rect x="1" y="2" width="10" height="1" fill="#d9a01f" />
        <rect x="3" y="3" width="6" height="2" fill="#ffe0b8" />
        <rect x="4" y="4" width="1" height="1" fill="#33323f" />
        <rect x="7" y="4" width="1" height="1" fill="#33323f" />
        <rect x="3" y="5" width="6" height="1" fill="#ffe0b8" />
        <rect x="5" y="6" width="2" height="1" fill="#b05f43" />
        <rect x="3" y="7" width="6" height="1" fill="#e85d75" />
        <rect x="2" y="8" width="8" height="2" fill="#e85d75" />
        <rect x="1" y="8" width="1" height="1" fill="#ffe0b8" />
        <rect x="10" y="8" width="1" height="1" fill="#ffe0b8" />
        <rect x="3" y="10" width="2" height="2" fill="#46425c" />
        <rect x="7" y="10" width="2" height="2" fill="#46425c" />
      </svg>
    </section>

    <!-- 横幅调色盘：点一下就换色、本机记住。
         刻意不进 user 表 —— 一个展示偏好换一次迁移+一次写接口，失败面多两个，收益为零；
         换设备回到默认薄荷色是可接受的降级 -->
    <div class="theme-palette" role="group" aria-label="横幅配色">
      <span class="palette-label">横幅配色</span>
      <button
        v-for="t in BANNER_THEMES"
        :key="t.key"
        type="button"
        class="palette-dot"
        :class="{ on: theme === t.key }"
        :style="{ background: `linear-gradient(180deg, ${t.light}, ${t.deep})` }"
        :title="t.name"
        :aria-label="`横幅换成${t.name}`"
        :aria-pressed="theme === t.key"
        @click="pickTheme(t.key)"
      />
    </div>

    <!-- 我的数据：发布 / 收藏 / 订单，点击跳转对应页面 -->
    <section class="stat-strip">
      <div class="stat stat-click" @click="router.push('/mygoods')">
        <span class="stat-num">{{ stats.goods }}</span>
        <span class="stat-label">发布商品</span>
      </div>
      <div class="stat-divider" />
      <div class="stat stat-click" @click="router.push('/collects')">
        <span class="stat-num">{{ stats.collects }}</span>
        <span class="stat-label">我的收藏</span>
      </div>
      <div class="stat-divider" />
      <div class="stat stat-click" @click="router.push('/orders?tab=buy')">
        <span class="stat-num">{{ stats.buyOrders }}</span>
        <span class="stat-label">买到的</span>
      </div>
      <div class="stat-divider" />
      <div class="stat stat-click" @click="router.push('/orders?tab=sell')">
        <span class="stat-num">{{ stats.sellOrders }}</span>
        <span class="stat-label">卖出的</span>
      </div>
    </section>

    <!-- 信息展示（只读） -->
    <el-card shadow="never" class="info-card">
      <div class="info-row" v-for="row in infoRows" :key="row.label">
        <span class="info-label">{{ row.label }}</span>
        <span class="info-value" :class="{ empty: row.empty }">{{ row.value }}</span>
      </div>
    </el-card>

    <!-- 编辑资料弹窗 -->
    <el-dialog v-model="editVisible" title="编辑资料" width="440px">
      <el-form :model="editForm" label-position="top">
        <el-form-item label="头像">
          <div class="avatar-edit">
            <el-avatar :size="56" :src="editForm.avatar || ''">
              {{ displayName({ nickname: editForm.nickname }).charAt(0) }}
            </el-avatar>
            <el-upload :show-file-list="false" accept="image/*" :http-request="handleUpload">
              <el-button size="small" :loading="uploading">更换头像</el-button>
            </el-upload>
          </div>
        </el-form-item>
        <el-form-item label="昵称">
          <el-input v-model="editForm.nickname" maxlength="50" placeholder="请输入昵称" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="editForm.phone" maxlength="11" placeholder="请输入手机号" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button text type="warning" @click="openPwd">修改密码</el-button>
          <div>
            <el-button @click="editVisible = false">取消</el-button>
            <el-button type="primary" :loading="saving" @click="saveProfile">保存修改</el-button>
          </div>
        </div>
      </template>
    </el-dialog>

    <!-- 修改密码弹窗（从编辑资料进入） -->
    <el-dialog v-model="pwdVisible" title="修改密码" width="400px" append-to-body>
      <p class="pwd-tip">修改后当前登录会失效，需要用新密码重新登录</p>
      <el-form :model="pwdForm" label-position="top">
        <el-form-item label="旧密码">
          <el-input v-model="pwdForm.oldPassword" type="password" show-password placeholder="请输入旧密码" />
        </el-form-item>
        <el-form-item label="新密码">
          <el-input
            v-model="pwdForm.newPassword"
            type="password"
            show-password
            placeholder="6-20 位，不含空格"
            maxlength="20"
          />
        </el-form-item>
        <el-form-item label="确认新密码">
          <el-input
            v-model="pwdForm.confirm"
            type="password"
            show-password
            placeholder="再次输入新密码"
            @keyup.enter="savePassword"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="pwdVisible = false">取消</el-button>
        <el-button type="primary" :loading="savingPwd" @click="savePassword">确认修改</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  getUserInfo,
  updateUser,
  changePassword,
  uploadFile,
  getMyGoods,
  getCollectList,
  getBuyOrders,
  getSellOrders
} from '../api'
import { useUserStore } from '../store/user'
import { displayName } from '../utils'

const router = useRouter()
const userStore = useUserStore()

const loading = ref(false)
const user = ref({})
const stats = reactive({ goods: 0, collects: 0, buyOrders: 0, sellOrders: 0 })

// ===== 横幅调色盘 =====
// 六档全部取"够深的一档"当底：横幅上的字永远是白色，换色不能把可读性换没了
const BANNER_THEMES = [
  { key: 'mint', name: '薄荷绿', light: '#3f9d92', deep: '#2f7d72' },
  { key: 'pink', name: '桃粉', light: '#f0708a', deep: '#d45873' },
  { key: 'gold', name: '蜂蜜金', light: '#d9a01f', deep: '#a87b0e' },
  { key: 'lav', name: '紫藤', light: '#8b7cd8', deep: '#6650c4' },
  { key: 'sky', name: '湖蓝', light: '#5ba3c9', deep: '#39779e' },
  { key: 'ink', name: '墨紫', light: '#5d5580', deep: '#413c56' }
]
const THEME_KEY = 'campus-trade:banner-theme'

function loadTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (BANNER_THEMES.some((t) => t.key === saved)) return saved
  } catch (e) {
    /* 隐私模式等存储不可用场景：默认色即可，不该拦页面渲染 */
  }
  return 'mint'
}
const theme = ref(loadTheme())

// 深浅两档作为 CSS 变量喂给横幅的渐变，棋格织纹与切角不用动
const bannerVars = computed(() => {
  const t = BANNER_THEMES.find((x) => x.key === theme.value) || BANNER_THEMES[0]
  return { '--b1': t.light, '--b2': t.deep }
})

function pickTheme(key) {
  theme.value = key
  try {
    localStorage.setItem(THEME_KEY, key)
  } catch (e) {
    /* 存不下去也换了色，本会话内生效 */
  }
}

const joinDate = computed(() => (user.value.createTime || '').slice(0, 10) || '—')

const infoRows = computed(() => {
  const u = user.value
  return [
    { label: '用户名', value: u.username || '—' },
    { label: '昵称', value: u.nickname || '未设置', empty: !u.nickname },
    { label: '手机号', value: u.phone || '未绑定', empty: !u.phone },
    { label: '身份', value: u.role === 'admin' ? '管理员' : '普通用户' },
    { label: '账号状态', value: u.status === 1 ? '正常' : '已禁用' },
    { label: '注册时间', value: u.createTime || '—' }
  ]
})

async function load() {
  loading.value = true
  try {
    const u = await getUserInfo()
    user.value = u
    userStore.setUser(u)
    // 统计数只取 total，各拉 1 条
    const [g, c, b, s] = await Promise.all([
      getMyGoods({ pageNum: 1, pageSize: 1 }).catch(() => null),
      getCollectList({ pageNum: 1, pageSize: 1 }).catch(() => null),
      getBuyOrders({ pageNum: 1, pageSize: 1 }).catch(() => null),
      getSellOrders({ pageNum: 1, pageSize: 1 }).catch(() => null)
    ])
    stats.goods = Number(g?.total) || 0
    stats.collects = Number(c?.total) || 0
    stats.buyOrders = Number(b?.total) || 0
    stats.sellOrders = Number(s?.total) || 0
  } catch (e) {
    // 错误已由拦截器提示
  } finally {
    loading.value = false
  }
}

// ---------- 编辑资料 ----------
const editVisible = ref(false)
const saving = ref(false)
const uploading = ref(false)
const editForm = reactive({ nickname: '', phone: '', avatar: '' })

function openEdit() {
  editForm.nickname = user.value.nickname || ''
  editForm.phone = user.value.phone || ''
  editForm.avatar = user.value.avatar || ''
  editVisible.value = true
}

async function handleUpload(options) {
  const fd = new FormData()
  fd.append('file', options.file)
  uploading.value = true
  try {
    editForm.avatar = await uploadFile(fd)
    ElMessage.success('头像已上传，保存后生效')
  } catch (e) {
    options.onError(e)
  } finally {
    uploading.value = false
  }
}

async function saveProfile() {
  if (editForm.phone && !/^1[3-9]\d{9}$/.test(editForm.phone)) {
    ElMessage.warning('手机号格式不正确')
    return
  }
  saving.value = true
  try {
    const body = {}
    if (editForm.nickname.trim()) body.nickname = editForm.nickname.trim()
    if (editForm.phone.trim()) body.phone = editForm.phone.trim()
    if (editForm.avatar) body.avatar = editForm.avatar
    await updateUser(body)
    ElMessage.success('资料已更新')
    editVisible.value = false
    await load()
  } catch (e) {
    // 错误已由拦截器提示
  } finally {
    saving.value = false
  }
}

// ---------- 修改密码 ----------
const pwdVisible = ref(false)
const savingPwd = ref(false)
const pwdForm = reactive({ oldPassword: '', newPassword: '', confirm: '' })

function openPwd() {
  pwdForm.oldPassword = ''
  pwdForm.newPassword = ''
  pwdForm.confirm = ''
  pwdVisible.value = true
}

async function savePassword() {
  if (!pwdForm.oldPassword || !pwdForm.newPassword) {
    ElMessage.warning('请输入旧密码和新密码')
    return
  }
  if (!/^\S{6,20}$/.test(pwdForm.newPassword)) {
    ElMessage.warning('新密码需 6-20 位且不含空格')
    return
  }
  if (pwdForm.newPassword !== pwdForm.confirm) {
    ElMessage.warning('两次输入的新密码不一致')
    return
  }
  savingPwd.value = true
  try {
    await changePassword({ oldPassword: pwdForm.oldPassword, newPassword: pwdForm.newPassword })
    ElMessage.success('密码已修改，请用新密码重新登录')
    pwdVisible.value = false
    editVisible.value = false
    userStore.logout()
    router.push('/login')
  } catch (e) {
    // 错误已由拦截器提示
  } finally {
    savingPwd.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.profile {
  max-width: 720px;
}

/* 档案横幅：深薄荷"玩家卡片" —— 3px 墨线包边 + 切角 + 硬影 + 细棋格织纹，
   渐变只留上下两档深度（斜向三色渐变是旧 SaaS 页味）。
   --b1/--b2 由调色盘注入（带默认值，JS 没跑也有完整底色） */
.profile-banner {
  --notch: 12px;
  position: relative;
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 26px 28px;
  border: 3px solid var(--ink);
  border-radius: 2px;
  background:
    repeating-conic-gradient(rgba(255, 255, 255, 0.05) 0% 25%, transparent 0% 50%) 0 0 / 16px 16px,
    linear-gradient(180deg, var(--b1, #3f9d92), var(--b2, #2f7d72));
  color: #fff;
  filter: drop-shadow(7px 8px 0 var(--shadow));
  clip-path: polygon(
    0 var(--notch), var(--notch) var(--notch), var(--notch) 0,
    calc(100% - var(--notch)) 0, calc(100% - var(--notch)) var(--notch), 100% var(--notch),
    100% calc(100% - var(--notch)), calc(100% - var(--notch)) calc(100% - var(--notch)), calc(100% - var(--notch)) 100%,
    var(--notch) 100%, var(--notch) calc(100% - var(--notch)), 0 calc(100% - var(--notch))
  );
}

/* 头像=玩家牌：白框 + 外圈墨线，深色横幅里靠描边而不是靠玻璃感分层 */
.banner-avatar {
  background: var(--butter);
  color: var(--ink);
  border: 3px solid var(--chalk);
  border-radius: 4px;
  box-shadow: 0 0 0 3px var(--ink), 4px 4px 0 rgba(6, 41, 48, 0.35);
  font-size: 28px;
  font-weight: 900;
  flex-shrink: 0;
}

.banner-info {
  flex: 1;
  min-width: 0;
}

.banner-name {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 22px;
  font-weight: 900;
  letter-spacing: 0.05em;
}

/* 管理员牌：粉底墨框的实体徽章，和导航键同语言 */
.banner-name :deep(.el-tag) {
  border: 2px solid var(--ink);
  border-radius: 2px;
  background: var(--pink);
  color: #fff;
  font-weight: 700;
  box-shadow: 0 2px 0 var(--pink-deep);
}

.banner-meta {
  margin-top: 8px;
  font-size: 13px;
  color: rgba(255, 253, 244, 0.8);
}

/* 编辑资料：纸白键按在深色面板上，悬停变黄油 —— 键壁是深金色 */
.profile-banner .el-button {
  --el-button-bg-color: var(--paper);
  --el-button-text-color: var(--ink);
  --el-button-hover-bg-color: var(--butter);
  --el-button-hover-text-color: #5b430f;
  --btn-3d: rgba(6, 41, 48, 0.5);
  border: 2px solid var(--ink);
  font-weight: 800;
  letter-spacing: 0.08em;
}

/* 小伙伴站位：横幅中段大片留白的右下与右上，避开文字与按钮。
   steps(2) 浮动 = 逐帧动画的顿感，不是丝滑漂移；pointer-events 关闭免得挡编辑按钮 */
.banner-critter {
  position: absolute;
  pointer-events: none;
}

.crit-dino {
  right: 30%;
  bottom: 12px;
  width: 44px;
  animation: crit-bob 2.8s steps(2, end) infinite;
}

.crit-hat {
  right: 19%;
  top: 12px;
  width: 38px;
  animation: crit-bob 3.6s steps(2, end) infinite reverse;
}

@keyframes crit-bob {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-3px); }
}

@media (max-width: 700px) {
  .banner-critter {
    display: none;
  }
}

/* 调色盘：六枚方形像素色卡（不用圆点 —— 圆形是 CSS 圆，方块才是像素），
   小梯度底 = 该主题的横幅预览；选中=黄油描边外环 + 半按状态 */
.theme-palette {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 10px 2px 0;
}

.palette-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-soft);
}

.palette-dot {
  width: 22px;
  height: 22px;
  padding: 0;
  border: 2px solid var(--ink);
  border-radius: 3px;
  cursor: pointer;
  box-shadow: 0 2px 0 rgba(70, 66, 92, 0.28);
  transition: transform 0.06s ease, box-shadow 0.06s ease;
}

.palette-dot:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 0 rgba(70, 66, 92, 0.28);
}

.palette-dot:active {
  transform: translateY(1px);
  box-shadow: 0 1px 0 rgba(70, 66, 92, 0.28);
}

.palette-dot.on {
  outline: 2px solid var(--butter);
  outline-offset: 2px;
  transform: translateY(1px);
  box-shadow: 0 1px 0 rgba(70, 66, 92, 0.28);
}

/* 统计条：四枚实体数据牌（每枚自带键壁，悬停抬起、按下吃掉键壁）——
   原来"一条卡片+发丝分割线"没有可点感，其实它们全部可跳转 */
.stat-strip {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin: 16px 0;
}

.stat-divider {
  display: none; /* 键与键之间的缝隙就是分隔，不需要竖线 */
}

.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 14px 8px;
  background: var(--paper);
  border: 2px solid var(--ink);
  border-radius: 2px;
  box-shadow: 0 4px 0 rgba(70, 66, 92, 0.22);
  transition: transform 0.06s ease, box-shadow 0.06s ease, background 0.12s ease;
}

.stat-click {
  cursor: pointer;
}

.stat-click:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 0 rgba(70, 66, 92, 0.22);
  background: #fdf6df;
}

.stat-click:active {
  transform: translateY(4px);
  box-shadow: 0 0 0 rgba(70, 66, 92, 0.22);
}

/* 数字是本组件的主角：VT323 大字号，薄荷深描色 */
.stat-num {
  font-family: var(--font-num);
  font-variant-numeric: tabular-nums;
  font-size: 32px;
  line-height: 1;
  color: var(--mint-deep);
}

.stat-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-soft);
}

.stat-click:hover .stat-label {
  color: var(--mint-deep);
}

/* 信息卡 */
.info-card {
  border-radius: 2px;
}

.info-row {
  display: flex;
  align-items: baseline;
  gap: 12px;
  padding: 13px 4px;
  border-bottom: 2px dashed #e7ecdd;
}

.info-row:last-child {
  border-bottom: none;
}

/* 标签做成小贴纸：浅草绿底 + 描边，替代"灰字标签列"的表格式读法 */
.info-label {
  flex-shrink: 0;
  padding: 1px 9px;
  background: #eef3e6;
  border: 1px solid var(--line);
  border-radius: 2px;
  color: var(--mint-deep);
  font-size: 12px;
  font-weight: 700;
}

.info-value {
  color: var(--ink);
  font-size: 15px;
  font-weight: 600;
  word-break: break-all;
}

.info-value.empty {
  color: #b3bcc4;
  font-weight: 400;
}

/* 弹窗内 */
.avatar-edit {
  display: flex;
  align-items: center;
  gap: 14px;
}

.dialog-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

/* 告示贴：黄纸 + 墨框 + 粉侧条 —— 错误/风险说明在像素世界里都是"贴上去的便签" */
.pwd-tip {
  font-size: 13px;
  color: #6b5a20;
  margin-bottom: 14px;
  padding: 8px 12px;
  background: #ffefc7;
  border: 2px solid var(--ink);
  border-left: 6px solid var(--pink);
  border-radius: 2px;
}

@media (max-width: 620px) {
  .profile-banner {
    flex-wrap: wrap;
    padding: 20px;
  }

  .profile-banner .el-button {
    width: 100%;
  }

  .stat-strip {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
