<template>
  <div class="auth-wrap">
    <el-card class="auth-card" shadow="never" :body-style="{ padding: '0' }">
      <aside class="auth-aside">
        <div class="aside-deco deco-a"></div>
        <div class="aside-deco deco-b"></div>
        <span class="brand-mark">集</span>
        <h2 class="aside-title">校园二手交易平台</h2>
        <p class="aside-slogan">把闲置物品，交给下一个需要它的人</p>
        <ul class="aside-feats">
          <li>同校面交，当面验货更放心</li>
          <li>教材数码宿舍好物，一站淘齐</li>
          <li>私信议价，聊开了再下单</li>
        </ul>
      </aside>

      <div class="auth-main">
        <el-tabs v-model="mode" stretch>
          <el-tab-pane label="登录" name="login">
            <el-form label-position="top" @submit.prevent>
              <el-form-item label="用户名">
                <el-input v-model="loginForm.username" placeholder="请输入用户名" />
              </el-form-item>
              <el-form-item label="密码">
                <el-input
                  v-model="loginForm.password"
                  type="password"
                  show-password
                  placeholder="请输入密码"
                  @keyup.enter="onLogin"
                />
              </el-form-item>
              <el-button class="auth-submit" type="primary" round :loading="loading" @click="onLogin">
                登录
              </el-button>
            </el-form>
          </el-tab-pane>

          <el-tab-pane label="注册" name="register">
            <el-form label-position="top" @submit.prevent>
              <el-form-item label="用户名">
                <el-input v-model="regForm.username" placeholder="请输入用户名" />
              </el-form-item>
              <el-form-item label="密码">
                <el-input
                  v-model="regForm.password"
                  type="password"
                  show-password
                  placeholder="请输入密码"
                />
              </el-form-item>
              <el-form-item label="昵称（可选）">
                <el-input v-model="regForm.nickname" placeholder="请输入昵称" />
              </el-form-item>
              <el-form-item label="手机号（可选）">
                <el-input v-model="regForm.phone" placeholder="请输入手机号" />
              </el-form-item>
              <el-form-item label="邮箱">
                <el-input v-model="regForm.email" placeholder="请输入邮箱（必填，全局唯一）" />
              </el-form-item>
              <el-form-item label="邮箱验证码">
                <div class="code-row">
                  <el-input v-model="regForm.code" maxlength="6" placeholder="6位验证码" />
                  <el-button
                    :disabled="!emailValid || cooldown > 0"
                    :loading="codeSending"
                    @click="onSendCode"
                  >
                    {{ cooldown > 0 ? cooldown + 's 后重发' : '获取验证码' }}
                  </el-button>
                </div>
              </el-form-item>
              <el-button class="auth-submit" type="primary" round :loading="loading" @click="onRegister">
                注册并登录
              </el-button>
            </el-form>
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { login, register, getUserInfo, sendEmailCode } from '../api'
import { useUserStore } from '../store/user'

const router = useRouter()
const userStore = useUserStore()

const mode = ref('login')
const loading = ref(false)
const loginForm = reactive({ username: '', password: '' })
const regForm = reactive({ username: '', password: '', nickname: '', phone: '', email: '', code: '' })

// 与后端 User.EMAIL_REGEX 同一条口径的正则；它只负责提前给人话提示，
// 格式的最终裁判仍是后端（发码和注册两处都会校验）
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/
const emailValid = computed(() => EMAIL_RE.test(regForm.email.trim()))

// 冷却秒数与后端 app.email-code.resend-cooldown-seconds（默认 60）对齐。
// 就算前端提前放开，后端 SETNX 冷却也会拒 —— 这里的禁用只是不让人白点一次
const codeSending = ref(false)
const cooldown = ref(0)
let cooldownTimer = null

function startCooldown(seconds) {
  cooldown.value = seconds
  cooldownTimer = setInterval(() => {
    cooldown.value -= 1
    if (cooldown.value <= 0) clearInterval(cooldownTimer)
  }, 1000)
}

onBeforeUnmount(() => cooldownTimer && clearInterval(cooldownTimer))

async function onSendCode() {
  const email = regForm.email.trim()
  if (!EMAIL_RE.test(email)) {
    ElMessage.warning('请先填写正确的邮箱')
    return
  }
  codeSending.value = true
  try {
    await sendEmailCode(email)
    ElMessage.success('验证码已发送')
    startCooldown(60)
  } catch (e) {
    // 错误已由拦截器提示（冷却/日限/已注册/限流的 msg 都来自后端）
  } finally {
    codeSending.value = false
  }
}

async function doLogin(username, password) {
  const token = await login({ username, password })
  userStore.token = token
  const user = await getUserInfo()
  userStore.setAuth(token, user)
  ElMessage.success('欢迎回来，' + (user.nickname || user.username))
  router.push('/market')
}

async function onLogin() {
  if (!loginForm.username.trim() || !loginForm.password) {
    ElMessage.warning('请输入用户名和密码')
    return
  }
  loading.value = true
  try {
    await doLogin(loginForm.username.trim(), loginForm.password)
  } catch (e) {
    // 错误已由拦截器提示
  } finally {
    loading.value = false
  }
}

async function onRegister() {
  if (!regForm.username.trim() || !regForm.password) {
    ElMessage.warning('请输入用户名和密码')
    return
  }
  // 邮箱/验证码是后端注册的必填闸门：前端先把关是为了不消耗一次后端验码流程，
  // 真正的强制仍在后端（绕过本页面直接调接口也一样会被 400）
  const email = regForm.email.trim()
  if (!EMAIL_RE.test(email)) {
    ElMessage.warning('请输入正确的邮箱')
    return
  }
  if (!/^\d{6}$/.test(regForm.code)) {
    ElMessage.warning('请输入6位邮箱验证码')
    return
  }
  loading.value = true
  try {
    const body = {
      username: regForm.username.trim(),
      password: regForm.password,
      email,
      code: regForm.code
    }
    if (regForm.nickname.trim()) body.nickname = regForm.nickname.trim()
    if (regForm.phone.trim()) body.phone = regForm.phone.trim()
    await register(body)
    ElMessage.success('注册成功，正在登录...')
    await doLogin(regForm.username.trim(), regForm.password)
  } catch (e) {
    // 错误已由拦截器提示
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-wrap {
  display: flex;
  justify-content: center;
  min-height: calc(100vh - 120px);
  align-items: center;
  padding: 40px 0;
}

.auth-card {
  width: 100%;
  max-width: 760px;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 22px 60px rgba(13, 89, 103, 0.16);
}

.auth-card :deep(.el-card__body) {
  display: flex;
}

.auth-aside {
  position: relative;
  overflow: hidden;
  flex: 0 0 288px;
  padding: 40px 34px;
  color: #fff;
  background: linear-gradient(150deg, #0b4f5d 0%, #167d8d 60%, #1f94a6 100%);
  display: flex;
  flex-direction: column;
}

/* 深色侧栏里的像素贴纸：两颗偏色方块 + 硬投影，代替原来的光晕圆 */
.aside-deco {
  position: absolute;
  pointer-events: none;
}

.deco-a {
  width: 26px;
  height: 26px;
  right: 54px;
  top: 58px;
  background: var(--butter);
  box-shadow: 40px 60px 0 -6px var(--pink), -14px 120px 0 -10px rgba(255, 255, 255, 0.5);
}

.deco-b {
  display: none; /* 方块贴纸已由 deco-a 的影列承担，两块光晕反而打架 */
}

.brand-mark {
  position: relative;
  display: grid;
  width: 52px;
  height: 52px;
  place-items: center;
  border: 3px solid rgba(255, 255, 255, 0.85);
  border-radius: 2px;
  background: rgba(255, 209, 102, 0.95);
  color: #1e544c;
  font-size: 26px;
  font-weight: 900;
  box-shadow: 4px 5px 0 rgba(6, 41, 48, 0.35);
  margin-bottom: auto;
}

.aside-title {
  position: relative;
  color: #fff;
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.01em;
  margin-top: 40px;
}

.aside-slogan {
  position: relative;
  margin-top: 8px;
  font-size: 13px;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.8);
}

.aside-feats {
  position: relative;
  list-style: none;
  margin-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.aside-feats li {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.86);
  padding-left: 18px;
  position: relative;
}

.aside-feats li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 6px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--warm);
}

.auth-main {
  flex: 1;
  padding: 30px 34px 34px;
}

.auth-submit {
  width: 100%;
  margin-top: 6px;
  height: 42px;
  font-size: 15px;
  font-weight: 600;
}

.code-row {
  display: flex;
  gap: 8px;
  width: 100%;
}

.code-row .el-input {
  flex: 1;
}

.code-row .el-button {
  flex: none;
  min-width: 110px;
}

@media (max-width: 640px) {
  .auth-card :deep(.el-card__body) {
    flex-direction: column;
  }
  .auth-aside {
    flex: none;
    padding: 28px 26px;
  }
  .aside-feats {
    display: none;
  }
  .aside-title {
    margin-top: 20px;
  }
}
</style>
